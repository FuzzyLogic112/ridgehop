#!/usr/bin/env bash
# 10 s README GIF cut from the rendered video: end of "problem", then check and repeater (7.0 s to 17.0 s).
# Usage (from demo-video/): npm run render && npm run gif   (needs ffmpeg and gifsicle)
set -euo pipefail
cd "$(dirname "$0")/.."
SRC=out/ridgehop-demo.mp4
DST=../docs/demo/promo.gif
START=${START:-7.0}
W=800
# A shared 256-colour palette drops the small coloured terminal text (UNREACHABLE, reachable, the badge).
# A swatch band of those colours, full and blended into the terminal background, is fed to palettegen
# so they always get a slot.
SWATCH=""
x=0
for c in f38ba8 a6e3a1 f9e2af 89b4fa 94e2d5 fcd34d 7dd3fc; do
  for mix in 1.0 0.7 0.45; do
    hex=$(python3 -c "b=(0x11,0x13,0x1c);c=bytes.fromhex('$c');print(''.join(f'{round(v*$mix+bb*(1-$mix)):02x}' for v,bb in zip(c,b)))")
    SWATCH+="drawbox=x=$x:y=ih-60:w=36:h=60:color=0x$hex:t=fill,"
    x=$((x + 36))
  done
done
TMP=$(mktemp --suffix=.gif)
ffmpeg -v error -y -ss "$START" -t 10 -i "$SRC" -filter_complex \
  "fps=12,scale=$W:-1:flags=lanczos,split[a][b];[a]pad=iw:ih+60,${SWATCH}palettegen=max_colors=256:stats_mode=full[p];[b][p]paletteuse=dither=none:diff_mode=rectangle" \
  -loop 0 "$TMP"
gifsicle -O3 --lossy=40 "$TMP" -o "$DST"
rm -f "$TMP"
echo "wrote $DST ($(du -h "$DST" | cut -f1))"
