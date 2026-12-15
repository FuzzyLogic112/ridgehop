"""Regenerates public/captures/ from real ridgehop runs on the repo's example data.

Run from demo-video/ (needs network for terrain tiles and OSM map tiles, uv, and Chrome for Playwright):
    pip install playwright && python3 scripts/make_captures.py
Every number in the video comes from these runs; nothing is typed in by hand.
"""

import html
import os
import re
import shutil
import subprocess
import tempfile
import urllib.request
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]  # the ridgehop repo
OUT = Path(__file__).resolve().parents[1] / "public"
CHROME = os.environ.get("CHROME", "/usr/bin/google-chrome")
A, B, ANZ = "-33.4261,-70.6106", "-33.3497,-70.5178", "meshtastic/ANZ/LONG_FAST"
MESH_FLAGS = "--plan --max-new 1 --explain --html mesh.html"
RT_ARGS = "--out reports --campaign hill-test --preset meshtastic/US/LONG_FAST --sender-height 3 --rx-height 1.5"

# name: (command shown at the prompt, command actually run, working dir)
RUNS = {
    "check": (f"ridgehop check {A} {B} --preset {ANZ}", f"uv run --quiet ridgehop check {A} {B} --preset {ANZ}", None),
    "repeater": (
        f"ridgehop repeater {A} {B} --preset {ANZ}",
        f"uv run --quiet ridgehop repeater {A} {B} --preset {ANZ}",
        None,
    ),
    "mesh": (
        f"ridgehop mesh examples/santiago-mesh.json --preset {ANZ} \\\n    {MESH_FLAGS}",
        f"uv run --quiet ridgehop mesh examples/santiago-mesh.json --preset {ANZ} {MESH_FLAGS}",
        None,
    ),
    "evaluate": ("ridgehop evaluate data/field-reports", "uv run --quiet ridgehop evaluate data/field-reports", None),
    "rangetest": (
        "python scripts/rangetest_to_reports.py rangetest.csv --out reports --campaign hill-test \\\n"
        "    --preset meshtastic/US/LONG_FAST --sender-height 3 --rx-height 1.5",
        f"uv run --quiet --project {ROOT} python {ROOT}/scripts/rangetest_to_reports.py rangetest.csv {RT_ARGS}"
        f" && uv run --quiet --project {ROOT} python {ROOT}/scripts/validate_reports.py reports",
        "rangetest",
    ),
    "mcp": ("", f"python3 {ROOT}/docs/demo/render_session.py {ROOT}/docs/demo/session.jsonl --fast", None),
}
MAPS = {
    "repeater": f"uv run --quiet ridgehop repeater {A} {B} --preset {ANZ} --html {{out}}",
    "coverage": f"uv run --quiet ridgehop coverage -33.4253,-70.6331 --radius 10 --preset {ANZ} --html {{out}}",
}


def run_tty(cmd: str, cwd: Path) -> str:
    """Run under a pseudo-terminal so ridgehop prints its colors, like in a real shell."""
    env = {**os.environ, "COLUMNS": "96"}
    r = subprocess.run(["script", "-q", "-e", "-c", cmd, "/dev/null"], cwd=cwd, env=env, capture_output=True, text=True)
    return r.stdout


PALETTE = {
    30: "#45475a",
    31: "#f38ba8",
    32: "#a6e3a1",
    33: "#f9e2af",
    34: "#89b4fa",
    35: "#f5c2e7",
    36: "#94e2d5",
    37: "#bac2de",
    90: "#7f849c",
    91: "#f38ba8",
    92: "#a6e3a1",
    93: "#f9e2af",
    94: "#89b4fa",
    95: "#f5c2e7",
    96: "#94e2d5",
    97: "#ffffff",
}


def ansi_to_html(text):
    out, style = [], {}
    pos = 0
    for m in re.finditer(r"\x1b\[([0-9;]*)m", text):
        out.append(span(text[pos : m.start()], style))
        pos = m.end()
        codes = [int(c) for c in m.group(1).split(";") if c] or [0]
        for c in codes:
            if c == 0:
                style = {}
            elif c == 1:
                style["b"] = True
            elif c == 2:
                style["dim"] = True
            elif c in PALETTE:
                style["c"] = PALETTE[c]
            elif c == 39:
                style.pop("c", None)
            elif c == 22:
                style.pop("b", None)
                style.pop("dim", None)
    out.append(span(text[pos:], style))
    return "".join(out)


def span(t, st):
    if not t:
        return ""
    t = html.escape(t)
    css = []
    if "c" in st:
        css.append(f"color:{st['c']}")
    if st.get("b"):
        css.append("font-weight:700")
    if st.get("dim"):
        css.append("opacity:.6")
    return f'<span style="{";".join(css)}">{t}</span>' if css else t


def wrap(lines, width=104):
    out = []
    for line in lines:
        plain = re.sub(r"\x1b\[[0-9;]*m", "", line)
        if len(plain) <= width:
            out.append(line)
            continue
        words, cur = plain.split(" "), ""
        indent = "      "
        for w in words:
            if len(cur) + len(w) + 1 > width and cur.strip():
                out.append(cur.rstrip())
                cur = indent
            cur += w + " "
        out.append(cur.rstrip())
    return out


def mesh_filter(lines):
    plain = [re.sub(r"\x1b\[[0-9;]*m", "", line) for line in lines]
    keep = list(range(0, 9))  # summary + header + first links
    i = next(n for n, line in enumerate(plain) if line.startswith("groups"))
    hidden = len([line for line in plain[9:i] if line.strip()])
    keep.append(None)
    keep += list(range(i, len(lines)))
    out = []
    for k in keep:
        out.append(f"\x1b[2m  … {hidden} more links …\x1b[0m\n" if k is None else lines[k])
    return out


def terminal_png(page, name: str, prompt_cmd: str, raw: str) -> None:
    lines = raw.replace("\r\n", "\n").replace("\r", "").rstrip("\n").split("\n")
    if name == "mesh":
        lines = mesh_filter(lines)
    if name == "rangetest":
        lines = lines[:2] + ["\x1b[92m❯\x1b[0m \x1b[1;97mpython scripts/validate_reports.py reports\x1b[0m"] + lines[2:]
    body = "\n".join(wrap(lines))
    prompt = (
        (
            '<span style="color:#a6e3a1">❯</span> <span style="color:#ffffff;font-weight:700">'
            + html.escape(prompt_cmd)
            + "</span>\n"
        )
        if prompt_cmd
        else ""
    )
    page.set_content(
        "<html><head><style>body{margin:0;background:#11131c;}"
        "pre{margin:0;padding:26px 30px;font:500 17px/1.5 'DejaVu Sans Mono',monospace;color:#cdd6f4;white-space:pre;}"
        f"</style></head><body><pre>{prompt}{ansi_to_html(body)}</pre></body></html>"
    )
    w = page.evaluate("document.querySelector('pre').scrollWidth")
    h = page.evaluate("document.querySelector('pre').scrollHeight")
    page.set_viewport_size({"width": max(w, 900), "height": h})
    page.screenshot(path=str(OUT / "captures" / f"{name}.png"))


def main() -> None:
    (OUT / "captures").mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        (tmp / "rangetest").mkdir()
        shutil.copy(ROOT / "tests/data/rangetest.csv", tmp / "rangetest")
        outputs = {}
        for name, (_, cmd, cwd) in RUNS.items():
            outputs[name] = run_tty(cmd, tmp / cwd if cwd else ROOT)
        shutil.move(ROOT / "mesh.html", tmp / "mesh.html")
        for name, cmd in MAPS.items():
            subprocess.run(cmd.format(out=tmp / f"{name}.html"), shell=True, cwd=ROOT, check=True, capture_output=True)
        with sync_playwright() as p:
            browser = p.chromium.launch(executable_path=CHROME)
            page = browser.new_page(viewport={"width": 1180, "height": 400}, device_scale_factor=2)
            for name, (prompt_cmd, _, _) in RUNS.items():
                terminal_png(page, name, prompt_cmd, outputs[name])
            page = browser.new_page(viewport={"width": 1440, "height": 900}, device_scale_factor=1.5)
            for name in ("repeater", "mesh", "coverage"):
                page.goto((tmp / f"{name}.html").as_uri(), wait_until="networkidle")
                page.wait_for_timeout(2500)
                page.screenshot(path=str(OUT / "captures" / f"map-{name}.png"))
            browser.close()
    shutil.copy(ROOT / "docs/accuracy-report.png", OUT / "captures/accuracy-report.png")
    # contributor avatars, from .all-contributorsrc
    import json

    (OUT / "avatars").mkdir(exist_ok=True)
    for c in json.loads((ROOT / ".all-contributorsrc").read_text())["contributors"]:
        url = f"https://avatars.githubusercontent.com/{c['login']}?s=120"
        urllib.request.urlretrieve(url, OUT / "avatars" / f"{c['login']}.png")
    print("captures written to", OUT)


if __name__ == "__main__":
    main()
