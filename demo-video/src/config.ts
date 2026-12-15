// Every text and number here comes from README.md, ROADMAP.md, docs/ or a real ridgehop run
// (see scripts/make_captures.py). Change copy here, not in the scene components.

export const FPS = 30;

export type Shot = {
  src: string; // file in public/captures
  title: string; // window title bar
  badge?: string; // small label in the title bar, e.g. to flag sample data
};

export type FeatureScene = {
  kind: 'feature';
  id: string;
  seconds: number;
  side: 'left' | 'right'; // where the headline goes
  line1: string;
  line2: string;
  sub: string;
  main: Shot;
  second?: Shot;
};

export type Scene =
  | {kind: 'intro'; id: string; seconds: number; name: string; tagline: string}
  | FeatureScene
  | {
      kind: 'roadmap';
      id: string;
      seconds: number;
      line1: string;
      line2: string;
      sub: string;
      pillars: {n: number; title: string; body: string; now?: boolean}[];
    }
  | {
      kind: 'community';
      id: string;
      seconds: number;
      line1: string;
      line2: string;
      sub: string;
      avatars: string[];
    }
  | {
      kind: 'outro';
      id: string;
      seconds: number;
      line1: string;
      line2: string;
      url: string;
      install: string;
      collage: Shot[];
    };

const CAP = {
  check: {src: 'captures/check.png', title: 'ridgehop check'},
  repeater: {src: 'captures/repeater.png', title: 'ridgehop repeater'},
  mesh: {src: 'captures/mesh.png', title: 'ridgehop mesh --plan'},
  mcp: {src: 'captures/mcp.png', title: 'Claude Code · ridgehop MCP server'},
  rangetest: {src: 'captures/rangetest.png', title: 'Range Test → field reports', badge: 'sample data'},
  evaluate: {src: 'captures/evaluate.png', title: 'ridgehop evaluate'},
  mapRepeater: {src: 'captures/map-repeater.png', title: 'repeater.html · ridgehop map'},
  mapMesh: {src: 'captures/map-mesh.png', title: 'mesh.html · ridgehop map'},
  mapCoverage: {src: 'captures/map-coverage.png', title: 'coverage.html · ridgehop map'},
  accuracy: {src: 'captures/accuracy-report.png', title: 'docs/accuracy-report.png'},
} satisfies Record<string, Shot>;

// Logins from .all-contributorsrc; the avatars are downloaded by scripts/make_captures.py.
export const CONTRIBUTORS = [
  'Joaquincuevas', 'anjana-cell', 'Aishk12', 'SHANNWD', 'Dokaxz', 'maoji-y', 'mir-ashiq', 'TheNinoDev',
  'ktwu1997', 'suirindo', 'upasanaraut07', 'sharvilshimpi27-gif', 'flaviomartil', 'aetsr', 'pkray2012',
  'lumen482', 'priyanshiranawat15', 'aarithooda', 'amirplop', 'YJuDeAd', 'qiaobochi040726-source', 'exitliqllm',
];

export const SCENES: Scene[] = [
  {
    kind: 'intro',
    id: 'intro',
    seconds: 3.5,
    name: 'ridgehop',
    tagline: 'Will your LoRa link reach? If not, where to hop.',
  },
  {
    kind: 'feature',
    id: 'problem',
    seconds: 4.5,
    side: 'left',
    line1: 'Range comes from terrain,',
    line2: 'not the radio.',
    sub: 'ridgehop checks LoRa and Meshtastic links over real 30 m terrain with the Longley-Rice / ITM model.',
    main: CAP.mapRepeater,
  },
  {
    kind: 'feature',
    id: 'check',
    seconds: 4.5,
    side: 'right',
    line1: 'Check any link',
    line2: 'in one command.',
    sub: 'Verdict, margin, bearings and the ridge in the way: here, 157 m above the line.',
    main: CAP.check,
  },
  {
    kind: 'feature',
    id: 'repeater',
    seconds: 4.5,
    side: 'left',
    line1: 'Blocked?',
    line2: 'Find where to hop.',
    sub: 'Ranks visible high sites by the weaker hop: −20.1 dB direct, +44.3 dB through a repeater at 1,314 m.',
    main: CAP.repeater,
    second: CAP.mapRepeater,
  },
  {
    kind: 'feature',
    id: 'mesh',
    seconds: 4.5,
    side: 'right',
    line1: 'Plan the whole mesh,',
    line2: 'not just one link.',
    sub: 'Every pair, isolated nodes, the repeater that joins two groups and the next node to add.',
    main: CAP.mesh,
    second: CAP.mapMesh,
  },
  {
    kind: 'feature',
    id: 'mcp',
    seconds: 4.5,
    side: 'left',
    line1: 'Ask your AI agent.',
    line2: 'It answers with terrain.',
    sub: 'An MCP server for Claude and any MCP client. Runs locally: no backend, no API keys.',
    main: CAP.mcp,
  },
  {
    kind: 'feature',
    id: 'rangetest',
    seconds: 4.5,
    side: 'right',
    line1: 'Measured it in the field?',
    line2: 'Make it data.',
    sub: 'Turn Meshtastic Range Test logs into field reports, then score the model with ridgehop evaluate.',
    main: CAP.rangetest,
    second: CAP.evaluate,
  },
  {
    kind: 'roadmap',
    id: 'roadmap',
    seconds: 5.5,
    line1: 'Where it’s going:',
    line2: 'the planner you open first.',
    sub: 'The four pillars of the ROADMAP.',
    pillars: [
      {n: 1, title: 'A web map, nothing to install', body: 'Click two points, see the verdict and the terrain profile, share the link.', now: true},
      {n: 2, title: 'Plan a whole network', body: 'Many nodes, where repeaters go, and what happens when one goes down.'},
      {n: 3, title: 'Calibrate with real measurements', body: 'Compare predictions with links people measured, and tune the model.'},
      {n: 4, title: 'More radios, formats and agents', body: 'MeshCore, Reticulum, LoRaWAN gateways, Google Earth, planning from an AI chat.'},
    ],
  },
  {
    kind: 'community',
    id: 'community',
    seconds: 4.5,
    line1: '22 contributors',
    line2: 'and counting.',
    sub: '25 open first-timers-only issues, each reserved for someone’s first PR.',
    avatars: CONTRIBUTORS,
  },
  {
    kind: 'outro',
    id: 'outro',
    seconds: 6.5,
    line1: 'Build it with us.',
    line2: 'Contribute.',
    url: 'github.com/Joaquincuevas/ridgehop',
    install: 'uvx ridgehop  ·  MIT  ·  PRs welcome',
    collage: [CAP.mapCoverage, CAP.check, CAP.mapMesh, CAP.mcp, CAP.repeater, CAP.mapRepeater],
  },
];

export const frames = (s: number) => Math.round(s * FPS);
export const TOTAL_FRAMES = SCENES.reduce((a, s) => a + frames(s.seconds), 0);
