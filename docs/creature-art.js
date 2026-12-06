// Drawn, creature version: the way you looked makes one odd little animal, drawn like a doodle in the margin of a notebook.
//   sky: its skin      land: its body      life: its face, its parts, how it gets about
//   thing: one strange extra organ         light: its temperament
// Nothing is picked. The page measures how your eyes moved over a run of mixed pictures, and fromProfile() turns
// that into all of these at once, each part reading a different mix of the measures, so no single look decides
// any one part. It stays an egg the whole time and hatches at the end. Afterwards it just lives on the page by
// itself: it wanders about and does its things now and then. Nothing on the last screen responds to the eyes.
// Two looks: create({style: 'doodle'}) is the coloured-marker notebook doodle; create({style: 'minimal'}) is the same
// creature in thin ink on a dot grid, with one muted colour taken from it, printed a little off the line.
window.CreatureArt = (() => {
const TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const sm = t => t * t * (3 - 2 * t);
const PN = new Float32Array(1024); { let s = 11; for (let i = 0; i < 1024; i++) { s = (s * 1664525 + 1013904223) >>> 0; PN[i] = s / 4294967296; } }
const h1 = i => PN[(i | 0) & 1023];
function rng(seed) { let s = (seed >>> 0) || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
const INK = '#26282d', PAPER = '#fbf8f0';
const FONT = "Gaegu, 'Segoe Print', 'Bradley Hand', 'Chalkboard SE', cursive";
// the minimal look: cool off-white paper, thin ink, and one muted colour printed slightly off the line
const PAPER_M = '#f2f2ef', FONT_M = 'Manrope, system-ui, sans-serif';

// ---------- what each pick gives it ----------
const SKIN = {
  sunset: {fill: ['#ffa25a', '#ff6f91'], shade: '#e0566e', pat: 'hatch', adj: 'Sunsetty'},
  'milky way': {fill: ['#3d4282'], shade: '#272b5c', pat: 'stars', adj: 'Starry'},
  aurora: {fill: ['#3ccaa6'], shade: '#25927a', pat: 'waves', adj: 'Shimmery'},
  lightning: {fill: ['#ffd43f'], shade: '#d9a400', pat: 'bolts', adj: 'Zappy'},
  fog: {fill: ['#d5dae1'], shade: '#9aa3b0', pat: 'fuzz', adj: 'Foggy'},
  rainbow: {fill: ['#ff6b6b'], shade: '#c94b4b', pat: 'bands', adj: 'Stripy'},
  clouds: {fill: ['#ffffff'], shade: '#b9d3ee', pat: 'puffs', puff: 1, adj: 'Fluffy'}
};
const BODY = {
  ocean: {rx: 1, ry: 0.9, blob: 0.05, noun: 'Puddle'},
  dunes: {rx: 1.45, ry: 0.62, legs: 4, noun: 'Sand-Loaf'},
  mountains: {rx: 1.1, ry: 0.82, peaks: 0.25, noun: 'Peak'},
  glacier: {rx: 1, ry: 0.92, sharp: 7, facets: 1, noun: 'Ice-Cube'},
  meadow: {rx: 1, ry: 0.9, grass: 1, noun: 'Lawn'},
  volcano: {rx: 1.05, ry: 0.95, pear: 0.3, crater: 1, noun: 'Hothead'},
  canyon: {rx: 1.1, ry: 0.82, square: 1, strata: 1, noun: 'Layer-Cake'},
  waterfall: {rx: 1, ry: 0.9, drips: 1, noun: 'Drip'},
  iceberg: {rx: 0.85, ry: 1.1, sharp: 6, point: 1.3, facets: 1, noun: 'Floe'}
};
// legs: legs | tentacles | curls | dangle | none
const LIFE = {
  fox: {pre: 'Fox', act: 'wag', legs: 'legs', speed: 1.3, tail: 'fox'},
  whale: {pre: 'Blub', act: 'spout', legs: 'none', float: 1, speed: 0.6},
  owl: {pre: 'Hoot', act: 'hoot', legs: 'legs', eye: 1.45, speed: 0.8},
  butterfly: {pre: 'Flutter', act: 'flap', legs: 'dangle', float: 1, speed: 1},
  jellyfish: {pre: 'Jelly', act: 'pulse', legs: 'tentacles', float: 1, speed: 0.7},
  wolf: {pre: 'Woof', act: 'howl', legs: 'legs', speed: 1.3, tail: 'wolf'},
  hummingbird: {pre: 'Zip', act: 'buzz', legs: 'dangle', float: 1, speed: 1.8},
  octopus: {pre: 'Inky', act: 'ink', legs: 'curls', speed: 0.9},
  elephant: {pre: 'Phant', act: 'trumpet', legs: 'legs', speed: 0.7},
  tiger: {pre: 'Stripe', act: 'roar', legs: 'legs', speed: 1.2, tail: 'tiger'},
  deer: {pre: 'Antle', act: 'listen', legs: 'legs', speed: 1.1, tail: 'deer'},
  kingfisher: {pre: 'Kingi', act: 'dive', legs: 'legs', speed: 1.2},
  turtle: {pre: 'Shello', act: 'hide', legs: 'legs', speed: 0.45}
};
const THING = {
  'sailing ship': {suf: 'sail', act: 'sail'}, lighthouse: {suf: 'beam', act: 'beam'}, observatory: {suf: 'scope', act: 'stargaze'},
  lanterns: {suf: 'glow', act: 'glow'}, teapot: {suf: 'pot', act: 'steam'}, bicycle: {suf: 'wheel', act: 'ring'},
  typewriter: {suf: 'clack', act: 'type'}, 'paper umbrella': {suf: 'brella', act: 'spin'}
};
const MOOD = {
  candlelight: {act: 'zzz', speed: 0.55, lid: 0.55, line: 'Sleeps through everything.'},
  moonlight: {act: 'blush', speed: 0.85, shy: 1, glowEyes: 1, line: 'Too shy to be looked at.'},
  neon: {act: 'zap', speed: 1.9, jitter: 1, line: 'Has never once sat still.'},
  sunbeams: {act: 'sparkle', speed: 1.2, grin: 1, line: 'Delighted to meet you.'},
  firelight: {act: 'flame', speed: 1.1, flame: 1, line: 'Do not poke. (Poke.)'},
  sunrise: {act: 'yawn', speed: 0.8, line: 'Always just waking up.'}
};
// rounds with no photographs: plain colours, shapes, dots and lines, picked on preference alone
const COLOUR = {
  tomato: {fill: '#ff5a4e', shade: '#c43a30'}, tangerine: {fill: '#ff9a3c', shade: '#cf6f1b'}, lemon: {fill: '#ffe14d', shade: '#cfa914', light: 1},
  mint: {fill: '#8de0b5', shade: '#4fae80', light: 1}, moss: {fill: '#86a94c', shade: '#59772d'}, teal: {fill: '#2bb3b1', shade: '#1a7f7e'},
  sky: {fill: '#7cc4ff', shade: '#4a8fd0', light: 1}, lilac: {fill: '#b59cff', shade: '#7e62d6'}, bubblegum: {fill: '#ff8fc8', shade: '#d65c9a'},
  plum: {fill: '#7a3b7d', shade: '#4f2152'}, ink: {fill: '#3b4050', shade: '#1f232b'}
};
const SHAPE = {
  spiky: {adj: 'Spiky', spiky: 1}, lumpy: {adj: 'Lumpy', lumpy: 1}, wobbly: {adj: 'Wobbly', wobbly: 1},
  boxy: {adj: 'Boxy', square: 1}, tall: {adj: 'Lanky', sx: 0.8, sy: 1.3}, wide: {adj: 'Chonky', sx: 1.28, sy: 0.8}
};
const EYES = {
  one: {pre: 'Mono', quirk: 'Sees everything exactly once.'}, three: {pre: 'Tri', quirk: 'The middle eye is for gossip.'},
  stalks: {pre: 'Stalk', quirk: 'Can see round corners.'},
  googly: {pre: '', quirk: 'Its eyes do not agree.'}
};
const LINE = {
  noodle: {arms: 'noodle', quirk: 'Waves at everyone.'}, zigzag: {arms: 'zigzag', quirk: 'Slightly electric.'},
  straight: {arms: 'stick', quirk: 'Talks with its hands.'},
  spring: {legs: 'spring', quirk: 'Cannot stop bouncing.'}
};
const CHOICES = {colour: Object.keys(COLOUR), shape: Object.keys(SHAPE), eyes: Object.keys(EYES), line: Object.keys(LINE)};

// ---------- how a way of looking becomes a creature ----------
// The page sums up the eyes as a profile, every value 0..1 with 0.5 as "no leaning either way":
//   what you favoured, relative to what you were shown:  L light, Sa colourful, Wm warm, Bu busy, Ve upright
//   which kinds of picture held you, relative to how often they came up:  Al living things, Pl places, Mk made things, Ab plain colours and shapes
//   how the eyes moved:  Rs restless, Ed drifting to the edges, Qk quick to land, Ag the first glance and the longest look agreeing
// Each part reads its own handful of these and takes whichever option sits nearest.
const MIND = {
  sky: {dims: ['L', 'Sa', 'Wm', 'Bu'], opts: {
    sunset: [0.6, 0.8, 0.9, 0.45], 'milky way': [0.15, 0.4, 0.2, 0.3], aurora: [0.35, 0.75, 0.15, 0.55], lightning: [0.3, 0.5, 0.5, 0.9],
    fog: [0.75, 0.1, 0.45, 0.15], rainbow: [0.7, 0.95, 0.6, 0.7], clouds: [0.9, 0.3, 0.4, 0.25]}},
  land: {dims: ['Ve', 'Bu', 'Wm', 'Ed'], opts: {
    ocean: [0.2, 0.3, 0.1, 0.5], dunes: [0.1, 0.2, 0.9, 0.3], mountains: [0.65, 0.6, 0.4, 0.4], glacier: [0.5, 0.4, 0.05, 0.75],
    meadow: [0.3, 0.75, 0.5, 0.25], volcano: [0.7, 0.7, 0.95, 0.6], canyon: [0.4, 0.5, 0.8, 0.85], waterfall: [0.9, 0.6, 0.3, 0.4], iceberg: [0.8, 0.3, 0.1, 0.9]}},
  shape: {dims: ['Bu', 'Ve', 'Rs'], opts: {
    spiky: [0.9, 0.5, 0.7], lumpy: [0.6, 0.4, 0.3], wobbly: [0.4, 0.45, 0.9], boxy: [0.15, 0.5, 0.1], tall: [0.4, 0.95, 0.4], wide: [0.4, 0.05, 0.4]}},
  life: {dims: ['Al', 'Qk', 'Rs', 'Wm', 'Ve'], opts: {
    fox: [0.7, 0.8, 0.6, 0.9, 0.4], whale: [0.35, 0.3, 0.3, 0.15, 0.15], owl: [0.5, 0.3, 0.2, 0.4, 0.85], butterfly: [0.6, 0.6, 0.85, 0.6, 0.6],
    jellyfish: [0.35, 0.3, 0.6, 0.2, 0.7], wolf: [0.7, 0.7, 0.5, 0.2, 0.4], hummingbird: [0.7, 0.8, 0.8, 0.6, 0.6], octopus: [0.5, 0.5, 0.7, 0.5, 0.3],
    elephant: [0.4, 0.2, 0.1, 0.6, 0.5], tiger: [0.85, 0.8, 0.4, 0.95, 0.3], deer: [0.6, 0.5, 0.4, 0.6, 0.9], kingfisher: [0.7, 0.9, 0.6, 0.3, 0.5],
    turtle: [0.35, 0.2, 0.2, 0.35, 0.25]}},
  thing: {dims: ['Mk', 'Ag', 'L', 'Bu'], opts: {
    'sailing ship': [0.5, 0.3, 0.6, 0.5], lighthouse: [0.6, 0.8, 0.7, 0.3], observatory: [0.6, 0.6, 0.2, 0.3], lanterns: [0.5, 0.4, 0.35, 0.8],
    teapot: [0.8, 0.7, 0.6, 0.2], bicycle: [0.7, 0.5, 0.6, 0.7], typewriter: [0.9, 0.9, 0.4, 0.6], 'paper umbrella': [0.45, 0.2, 0.7, 0.5]}},
  light: {dims: ['Ag', 'Rs', 'L', 'Qk'], opts: {
    candlelight: [0.6, 0.1, 0.3, 0.1], moonlight: [0.1, 0.3, 0.25, 0.4], neon: [0.4, 0.95, 0.5, 0.8], sunbeams: [0.95, 0.4, 0.85, 0.7],
    firelight: [0.85, 0.6, 0.5, 0.95], sunrise: [0.5, 0.25, 0.75, 0.25]}},
  eyes: {dims: ['Rs', 'Ed', 'Ag'], opts: {two: [0.4, 0.35, 0.6], one: [0.2, 0.25, 0.8], three: [0.6, 0.6, 0.4], stalks: [0.4, 0.95, 0.5], googly: [0.95, 0.4, 0.2]}},
  line: {dims: ['Rs', 'Bu', 'Qk'], opts: {none: [0.3, 0.2, 0.3], noodle: [0.6, 0.4, 0.4], zigzag: [0.7, 0.9, 0.7], straight: [0.3, 0.35, 0.6], spring: [0.9, 0.6, 0.9]}}
};
function hsl(hex) {
  const v = parseInt(hex.slice(1), 16), r = (v >> 16) / 255, g = (v >> 8 & 255) / 255, b = (v & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  if (!d) return {h: 0, s: 0, l};
  const s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  const h = mx === r ? ((g - b) / d + (g < b ? 6 : 0)) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return {h: h * 60, s, l};
}
// any colour string as rgb 0..255 with alpha, lightness and saturation (null where it can't be read)
function parseCol(c) {
  if (typeof c !== 'string') return null;
  let r, g, b, a = 1;
  if (c[0] === '#') {
    let h = c.slice(1); if (h.length === 3) h = h.replace(/./g, x => x + x);
    r = parseInt(h.slice(0, 2), 16); g = parseInt(h.slice(2, 4), 16); b = parseInt(h.slice(4, 6), 16);
    if (h.length === 8) a = parseInt(h.slice(6, 8), 16) / 255;
  } else { const m = /rgba?\(([^)]+)\)/.exec(c); if (!m) return null; [r, g, b, a = 1] = m[1].split(',').map(Number); }
  const mx = Math.max(r, g, b) / 255, mn = Math.min(r, g, b) / 255, l = (mx + mn) / 2, d = mx - mn;
  return {r, g, b, a, l, s: d ? (l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn)) : 0};
}
function hslRgb(h, s, l) {
  const k = n => (n + h / 30) % 12, q = s * Math.min(l, 1 - l);
  return [0, 8, 4].map(n => Math.round(255 * (l - q * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1)))));
}
// its colour: the hue your eyes gathered overall, as light and as colourful as you leant
function colourFor(p, rand) {
  let best = null, bd = 1e9;
  for (const [nm, c] of Object.entries(COLOUR)) {
    const q = hsl(c.fill), tl = 0.3 + 0.45 * p.L, ts = 0.3 + 0.7 * p.Sa;
    const dh = p.hue === null ? rand() : Math.min(Math.abs(q.h - p.hue), 360 - Math.abs(q.h - p.hue)) / 180;
    const d = dh * 1.2 + Math.abs(q.l - tl) * 0.8 + Math.abs(q.s - ts) * 0.4 + rand() * 0.05;
    if (d < bd) { bd = d; best = nm; }
  }
  return best;
}
function fromProfile(p, rand = Math.random) {
  const out = {colour: colourFor(p, rand)};
  for (const [key, m] of Object.entries(MIND)) {
    let best = null, bd = 1e9;
    for (const [nm, a] of Object.entries(m.opts)) {
      const d = m.dims.reduce((s, k, i) => s + ((p[k] === undefined ? 0.5 : p[k]) - a[i]) ** 2, 0) / m.dims.length + rand() * 0.012;
      if (d < bd) { bd = d; best = nm; }
    }
    out[key] = best;
  }
  return out;
}
function shapeBody(B, shp) {
  if (!shp) return B;
  B = Object.assign({}, B);
  if (shp.sx) { B.rx *= shp.sx; B.ry *= shp.sy; }
  if (shp.square) B.square = 1;
  if (shp.spiky) B.spiky = 1;
  if (shp.lumpy) B.lumpy = 1;
  if (shp.wobbly) B.wobbly = 1;
  return B;
}
// what it does, when poked or when the mood takes it
const ACTS = {
  sail: {dur: 2.2, say: 'ahoy!'}, beam: {dur: 2.6}, stargaze: {dur: 2.6, sound: 'pop'}, glow: {dur: 2.2}, steam: {dur: 2.2, sound: 'whistle'},
  ring: {dur: 1.4, say: 'ring ring!', sound: 'bell', hop: 1}, type: {dur: 3.2, type: 1, sound: 'clack'}, spin: {dur: 1.8},
  wag: {dur: 1.6}, spout: {dur: 1.8, sound: 'pop'}, hoot: {dur: 1.6, say: 'hoo?'}, flap: {dur: 1.4}, pulse: {dur: 1.8},
  howl: {dur: 2.2, say: 'awoooo', open: 1}, buzz: {dur: 1.4, say: 'bzzzz', dash: 1}, ink: {dur: 2.4, sound: 'pop'},
  trumpet: {dur: 1.8, say: 'PRRRT!'}, roar: {dur: 1.4, say: 'rawr.', open: 1}, listen: {dur: 1.8, say: '?'}, dive: {dur: 1.2, hop: 1.3},
  hide: {dur: 2.4}, zzz: {dur: 3}, blush: {dur: 2}, zap: {dur: 1.2, sound: 'zap'}, sparkle: {dur: 1.6}, flame: {dur: 1.6, sound: 'whoosh', open: 1},
  yawn: {dur: 2.2, open: 1}
};
const WORDS = ['hello', 'snack?', 'i exist', 'bloop', 'help', 'wow', 'more pokes', 'tuesday', 'hm.', 'ok'];

function create(opts = {}) {
  const sound = opts.sound || (() => {});
  // style 'minimal': every colour becomes ink, paper, or a tint of one accent taken from the creature's own colour;
  // lines are thinner and steadier, fills are printed a little off the line, and it says nothing out loud
  const M = opts.style === 'minimal';
  let ACC = '#8fa6b8', accRGB = '143,166,184', accFrom = null;
  const toneMemo = new Map();
  function tone(c) {   // -> [colour, print it multiplied]
    if (c === ACC) return [ACC, true];
    if (toneMemo.has(c)) return toneMemo.get(c);
    const p = parseCol(c); let out;
    if (!p) out = [ACC, true];
    else if (p.l < 0.3) out = [`rgba(38,40,45,${p.a})`, false];
    else if (p.l > 0.86 || (p.s < 0.12 && p.l > 0.7)) out = [`rgba(242,242,239,${p.a})`, false];
    else out = [`rgba(${accRGB},${(p.a * 0.6).toFixed(3)})`, true];
    toneMemo.set(c, out); return out;
  }
  const inkOf = c => { if (!M) return c || INK; const p = parseCol(c); return !p ? INK : p.l > 0.86 ? `rgba(242,242,239,${p.a})` : `rgba(38,40,45,${p.a})`; };
  function setAccent(T) {
    const f = T.skin.fill[0], src = (parseCol(f) || {s: 1}).s < 0.12 ? T.skin.shade : f;
    if (src === accFrom) return; accFrom = src; toneMemo.clear();
    const q = hsl(src), rgb = hslRgb(q.h, clamp(q.s, 0.2, 0.55) * 0.68, clamp(q.l, 0.55, 0.72));
    accRGB = rgb.join(','); ACC = `rgb(${accRGB})`;
  }
  const S = {layers: {}, tempo: 1, seed: (Math.random() * 1e9) | 0, act: null, actI: 0, surprise: -9,
    c: {x: 0, y: 0, vx: 0, vy: 0, face: 1, faceS: 1, sq: 0, sqv: 0, walk: 0, tx: 0, nextWander: 0, nextAct: 7, held: false, placed: false, hide: 0, turnAt: -9},
    ink: [], hatched: false, hatchAt: -9, popped: false, grow: 0};
  const r = rng(S.seed);
  const spots = Array.from({length: 26}, () => [r() * 2 - 1, r() * 2 - 1, r()]);
  const sceneStars = Array.from({length: 46}, () => [r(), r() * 0.55, r()]);
  let lastT = null, now = 0, bf = 0, R = 60, P = 1 / 60, G = 400, Wc = 800, Hc = 600;
  const anchor = {head: [0, 0], top: [0, 0]};

  // ---------- doodle pen: every line boils a little, several times a second ----------
  const J = k => h1(k * 13 + bf * 101) - 0.5;
  function trace(g, pts, closed, sharp, seed, amp = 1.3) {
    if (M) amp *= 0.55;   // a steadier hand
    const n = pts.length, Q = pts.map((p, i) => [p[0] + J(seed + i * 2) * amp * P, p[1] + J(seed + i * 2 + 1) * amp * P]);
    g.beginPath();
    if (sharp || n < 3) { Q.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); if (closed) g.closePath(); return; }
    if (closed) {
      g.moveTo((Q[n - 1][0] + Q[0][0]) / 2, (Q[n - 1][1] + Q[0][1]) / 2);
      for (let i = 0; i < n; i++) { const a = Q[i], b = Q[(i + 1) % n]; g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); }
      g.closePath();
    } else {
      g.moveTo(Q[0][0], Q[0][1]);
      for (let i = 1; i < n - 1; i++) { const a = Q[i], b = Q[i + 1]; g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); }
      g.lineTo(Q[n - 1][0], Q[n - 1][1]);
    }
  }
  // a filled shape: marker colour laid a little off the line, then the ink outline
  function blob(g, pts, fill, o = {}) {
    const seed = o.seed || 1;
    if (fill) {
      g.save();
      let f = fill;
      if (M) { let mul; [f, mul] = typeof fill === 'string' ? tone(fill) : [ACC, true]; if (mul) g.globalCompositeOperation = 'multiply'; }
      g.translate((M ? 3.2 : 2.4) * P, (M ? 2.6 : 2) * P); trace(g, pts, true, o.sharp, seed + 400, 2);
      g.fillStyle = f; if (o.alpha !== undefined) g.globalAlpha *= o.alpha; g.fill();
      if (o.pattern) { g.clip(); g.globalCompositeOperation = 'source-over'; o.pattern(); }
      g.restore();
    }
    if (o.lw === 0) return;
    trace(g, pts, true, o.sharp, seed); g.lineWidth = (o.lw || 2.6) * P * (M ? 0.7 : 1); g.strokeStyle = inkOf(o.ink); g.lineJoin = g.lineCap = 'round'; g.stroke();
  }
  function line(g, pts, o = {}) {
    trace(g, pts, false, o.sharp, o.seed || 3, o.amp === undefined ? 1.3 : o.amp);
    g.lineWidth = (o.lw || 2.6) * P * (M ? 0.7 : 1); g.strokeStyle = inkOf(o.ink); g.lineCap = g.lineJoin = 'round'; g.stroke();
  }
  function tube(g, pts, col, w, seed) {
    if (M) { line(g, pts, {lw: Math.max(2.6, w * 0.5), seed, amp: 0.6}); return; }   // limbs as single pen strokes
    line(g, pts, {lw: w + 5, seed, amp: 0.6}); line(g, pts, {lw: w, ink: col, seed, amp: 0.6});
  }
  const ell = (cx, cy, rx, ry, rot = 0, n = 16) => Array.from({length: n}, (_, i) => {
    const a = i / n * TAU, x = Math.cos(a) * rx, y = Math.sin(a) * ry;
    return [cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)];
  });
  const circ = (cx, cy, rr, n = 14) => ell(cx, cy, rr, rr, 0, n);
  function text(g, s, x, y, size, o = {}) {
    g.font = (o.bold ? '700 ' : '400 ') + size + 'px ' + FONT; g.textAlign = o.align || 'center'; g.textBaseline = 'middle';
    g.fillStyle = o.col || INK; g.fillText(s, x, y);
  }

  // ---------- hatching: every part arrives at once ----------
  // parts: {sky, colour, land, shape, life, eyes, thing, line, light} -> option names
  function hatch(parts) {
    for (const [key, nm] of Object.entries(parts)) if (nm) S.layers[key] = {key, name: nm, at: null};
    S.hatched = true; S.hatchAt = now; S.popped = false;
  }
  const CRACK = 1.1;   // seconds the egg shakes and cracks before it opens
  const fadeIn = (L, t) => { if (!L) return 0; if (L.at === null) L.at = t; return sm(clamp((t - L.at) / 1.4, 0, 1)); };
  function traits() {
    const n = k => S.layers[k] && S.layers[k].name;
    const life = LIFE[n('life')] || null, thing = THING[n('thing')] || null, mood = MOOD[n('light')] || null;
    const col = COLOUR[n('colour')], shp = SHAPE[n('shape')], ln2 = LINE[n('line')] || {};
    let skin = SKIN[n('sky')] || {fill: ['#f3e7c9'], shade: '#c9b98f', pat: '', adj: 'Plain'};
    if (col) skin = Object.assign({}, skin, {fill: skin.fill.length > 1 ? [col.fill, col.shade] : [col.fill], shade: col.shade, star: col.light ? col.shade : '#fff'});
    const body = BODY[n('land')] ? shapeBody(BODY[n('land')], shp) : null, wheel = n('thing') === 'bicycle';
    return {skin, body, life, thing, mood, wheel, shape: shp, lifeName: n('life'), thingName: n('thing'),
      eyes: n('eyes') || 'two', arms: ln2.arms || null, quirk: ln2.quirk || (EYES[n('eyes')] || {}).quirk || '',
      float: !!(life && life.float) && !wheel, legs: wheel ? 'wheel' : ln2.legs || (life ? life.legs : 'legs'),
      speed: (life ? life.speed : 1) * (mood ? mood.speed : 1) * Math.sqrt(S.tempo)};
  }
  function name() {
    const T = traits(), pre = T.life ? T.life.pre : 'Blob', suf = T.thing ? T.thing.suf : 'ling', ep = (EYES[T.eyes] || {}).pre;
    return {name: (ep ? ep + pre.toLowerCase() : pre) + suf, line: T.mood ? T.mood.line : '', quirk: T.quirk,
      kind: 'the ' + T.skin.adj + (T.shape ? ' ' + T.shape.adj : '') + ' ' + (T.body ? T.body.noun : 'Egg')};
  }
  function skinFill(g, T, top, bot) {
    if (M) return ACC;
    const f = T.skin.fill; if (f.length < 2) return f[0];
    const gr = g.createLinearGradient(0, top, 0, bot); gr.addColorStop(0, f[0]); gr.addColorStop(1, f[1]); return gr;
  }
  const legHFor = T => T.legs === 'none' ? 0.1 : T.legs === 'dangle' ? 0.25 : T.legs === 'wheel' ? 0.62 :T.legs === 'spring' ? 0.55 : T.legs === 'curls' || T.legs === 'tentacles' ? 0.4 : 0.42;

  // ---------- acting ----------
  function startAct(kind, t) {
    const A = ACTS[kind]; if (!A) return;
    S.act = {kind, at: t, dur: A.dur, word: WORDS[(Math.random() * WORDS.length) | 0]};
    if (A.sound) sound(A.sound);
    const c = S.c, T = traits();
    if (A.hop && !T.float && c.y >= G - 2) c.vy = -R * 9 * A.hop;
    if (A.dash) c.vx = c.face * R * 9;
    if (kind === 'ink') S.ink = Array.from({length: 7}, () => [Math.random() - 0.5, Math.random() - 0.5, 0.3 + Math.random() * 0.5]);
  }
  function actList(T) { return [T.thing && T.thing.act, T.life && T.life.act, T.mood && T.mood.act].filter(Boolean); }
  const acting = k => S.act && S.act.kind === k ? clamp((now - S.act.at) / S.act.dur, 0, 1) : -1;

  // ---------- moving ----------
  function step(dt, t, W, H) {
    const c = S.c, T = traits();
    if (!T.body || t - S.hatchAt < CRACK) { c.x = W / 2; c.y = G; c.tx = W / 2; c.vx = c.vy = 0; c.placed = true; return; }   // an egg stays put
    if (!S.popped) { S.popped = true; c.sqv += 24; sound('pop'); c.nextAct = t + 6; }   // out it comes
    const spd = R * 1.5 * T.speed, hoverY = G - R * (1.0 + 0.12 * Math.sin(t * 1.7));
    if (T.float) { c.vy += ((hoverY - c.y) * 9 - c.vy * 3) * dt; c.y += c.vy * dt; }
    else {
      c.vy += R * 32 * dt; c.y += c.vy * dt;
      if (c.y >= G) {
        if (c.vy > R * 7) { c.sqv += clamp(c.vy / (R * 2), 4, 22); sound('boing'); c.vy = -c.vy * 0.32; }
        else c.vy = 0;
        c.y = G;
      }
    }
    // it gets on with its own life now: it wanders about the page and does its things now and then
    const grounded = T.float || c.y >= G - 1;
    if (grounded && acting('hide') < 0) {
      if (t > c.nextWander) { c.tx = R * 2 + Math.random() * (W - R * 4); c.nextWander = t + 5 + Math.random() * 5; }
      c.tx = clamp(c.tx, R * 1.8, W - R * 1.8);
      // it only turns round when it has somewhere to go behind it, after slowing down, and not again for a while
      const d = c.tx - c.x, want = Math.sign(d);
      if (Math.abs(d) > R * 0.5) {
        if (want !== c.face) { if (t - c.turnAt > 1.2 && Math.abs(c.vx) < R * 0.2) { c.face = want; c.turnAt = t; } else c.vx = lerp(c.vx, 0, 0.2); }
        else c.vx = lerp(c.vx, want * spd, 0.08);
      } else c.vx = lerp(c.vx, 0, 0.15);
      if (T.mood && T.mood.jitter && !T.float && c.y >= G - 1 && Math.random() < dt * 0.5) c.vy = -R * 7;
      // on springs it bounces as it goes, and now and then for no reason at all
      if (T.legs === 'spring' && !T.float && c.y >= G - 1 && c.vy === 0 && (Math.abs(c.vx) > R * 0.3 || Math.random() < dt * 0.8)) { c.vy = -R * 6; c.sqv -= 8; }
    }
    c.x += c.vx * dt;
    if (c.x < R * 1.4) { c.x = R * 1.4; c.vx = 0; c.tx = c.x; }
    if (c.x > W - R * 1.4) { c.x = W - R * 1.4; c.vx = 0; c.tx = c.x; }
    c.walk += c.vx * dt / (R * 0.32);
    c.faceS = c.face;   // it faces the other way at once: no turning animation
    c.sqv += (-130 * c.sq - 8 * c.sqv) * dt; c.sq = clamp(c.sq + c.sqv * dt, -0.35, 0.35);
    c.hide = lerp(c.hide, acting('hide') >= 0 ? 1 : 0, Math.min(1, dt * 6));
    if (S.act && t - S.act.at > S.act.dur) S.act = null;
    if (!S.act && !c.held && t > c.nextAct) { const L = actList(T); if (L.length) startAct(L[(Math.random() * L.length) | 0], t); c.nextAct = t + 7 + Math.random() * 7; }
  }

  // ---------- the body ----------
  function bodyPts(B, T, t) {
    const pts = [], n = B.spiky ? Math.max(B.sharp || 0, 9) * 2 : B.sharp || 48;
    for (let i = 0; i < n; i++) {
      const th = i / n * TAU + (B.sharp || B.spiky ? -Math.PI / 2 : 0);
      let c = Math.cos(th), s = Math.sin(th), rr = 1;
      if (B.square) { c = Math.sign(c) * Math.pow(Math.abs(c), 0.55); s = Math.sign(s) * Math.pow(Math.abs(s), 0.55); }
      if (B.blob) rr += B.blob * Math.sin(th * 3 + t * 2) + 0.03 * Math.sin(th * 5 - t * 3);
      if (B.peaks && s < 0) rr += B.peaks * Math.pow(Math.max(0, Math.sin(th * 6 + 1)), 2) * -s;
      if (B.lumpy) rr += 0.14 * Math.abs(Math.sin(th * 4.5 + 0.3)) - 0.06;
      if (B.wobbly) rr += 0.07 * Math.sin(th * 4 + t * 6) + 0.04 * Math.sin(th * 7 - t * 4.5);
      if (B.spiky) rr *= (i % 2 ? 0.8 : 1.14) * (i === 0 && B.point ? B.point : 1);
      else if (B.sharp) rr *= i === 0 && B.point ? B.point : 0.9 + 0.2 * h1(i * 7 + 3);
      if (T.skin.puff) rr += 0.07 * Math.abs(Math.sin(th * 7));
      pts.push([c * B.rx * (1 + (B.pear || 0) * s) * rr, s * B.ry * rr]);
    }
    return pts;
  }
  // a point on its top, u from -1 (back) to 1 (front)
  const topAt = (B, u) => [u * B.rx * (1 - (B.pear || 0) * 0.6) * 0.95, -B.ry * Math.sqrt(Math.max(0, 1 - u * u)) * 0.96];
  function pattern(g, T, B, t) {
    const sk = T.skin, rx = B.rx * 1.4, ry = B.ry * 1.4;
    if (M) switch (sk.pat) {   // a few ink marks say what its skin is, instead of colouring it in
      case 'stars': spots.slice(0, 6).forEach(([x, y], k) => { const px = x * B.rx * 0.7, py = y * B.ry * 0.6, s = 0.05; line(g, [[px - s, py], [px + s, py]], {lw: 1.8, seed: 50 + k}); line(g, [[px, py - s], [px, py + s]], {lw: 1.8, seed: 56 + k}); }); break;
      case 'waves': for (let k = 0; k < 2; k++) line(g, Array.from({length: 10}, (_, i) => [-B.rx * 0.7 + i / 9 * B.rx * 1.4, B.ry * (0.15 + k * 0.25) + Math.sin(i * 1.1 + t * 1.5 + k) * 0.05]), {lw: 1.8, seed: 60 + k}); break;
      case 'bolts': line(g, [[-B.rx * 0.2, -B.ry * 0.1], [-B.rx * 0.05, B.ry * 0.25], [-B.rx * 0.25, B.ry * 0.3], [-B.rx * 0.1, B.ry * 0.7]], {lw: 1.8, sharp: 1, seed: 70}); break;
      case 'bands': for (let k = 0; k < 3; k++) line(g, [[-rx, B.ry * (0.2 + k * 0.2)], [rx, B.ry * (0.2 + k * 0.2)]], {lw: 1.6, seed: 75 + k}); break;
      case 'puffs': for (let k = 0; k < 2; k++) line(g, Array.from({length: 6}, (_, i) => { const a = Math.PI * (0.15 + i / 5 * 0.7); return [-B.rx * 0.35 + k * 0.4 + Math.cos(a) * 0.16, B.ry * 0.5 + Math.sin(a) * 0.08]; }), {lw: 1.8, seed: 80 + k}); break;
      case 'hatch': for (let k = 0; k < 5; k++) line(g, [[-B.rx * 0.75 + k * 0.12, B.ry * 0.85], [-B.rx * 0.55 + k * 0.12, B.ry * 0.5]], {lw: 1.6, seed: 90 + k}); break;
    }
    else switch (sk.pat) {
      case 'stars': { const sc = sk.star || '#fff'; for (const [x, y, s] of spots) { const px = x * rx, py = y * ry; if (s > 0.75) { line(g, [[px - 0.07, py], [px + 0.07, py]], {lw: 2, ink: sc, seed: 50}); line(g, [[px, py - 0.07], [px, py + 0.07]], {lw: 2, ink: sc, seed: 51}); } else { g.fillStyle = sc; g.beginPath(); g.arc(px, py, (1 + s * 2) * P, 0, TAU); g.fill(); } } break; }
      case 'waves': for (let k = 0; k < 3; k++) line(g, Array.from({length: 12}, (_, i) => [-rx + i / 11 * rx * 2, -ry * 0.5 + k * ry * 0.45 + Math.sin(i * 0.9 + t * 1.5 + k) * 0.08]), {lw: 7, ink: k % 2 ? '#8f6bff' : '#b8f27c', seed: 60 + k, amp: 0.5}); break;
      case 'bolts': for (let k = 0; k < 3; k++) { const x0 = -B.rx * 0.6 + k * B.rx * 0.55; line(g, [[x0, -ry], [x0 + 0.12, -0.2], [x0 - 0.05, -0.1], [x0 + 0.1, ry]], {lw: 4, ink: '#d9a400', sharp: 1, seed: 70 + k}); } break;
      case 'bands': ['#ff6b6b', '#ffa94d', '#ffe066', '#69db7c', '#4dabf7', '#9775fa'].forEach((col, k) => { g.fillStyle = col; g.fillRect(-rx, -ry + k * ry * 2 / 6, rx * 2, ry * 2 / 6 + 0.01); }); break;
      case 'puffs': for (let k = 0; k < 4; k++) line(g, Array.from({length: 6}, (_, i) => { const a = Math.PI * (0.15 + i / 5 * 0.7); return [-B.rx * 0.5 + k * 0.35 + Math.cos(a) * 0.2, B.ry * 0.55 + Math.sin(a) * 0.1]; }), {lw: 2.4, ink: sk.shade, seed: 80 + k}); break;
      case 'hatch': for (let k = 0; k < 7; k++) line(g, [[-B.rx * 0.9 + k * 0.16, B.ry * 0.95], [-B.rx * 0.6 + k * 0.16, B.ry * 0.45]], {lw: 2, ink: sk.shade, seed: 90 + k}); break;
    }
    if (B.strata) for (let k = 1; k < 5; k++) line(g, Array.from({length: 8}, (_, i) => [-rx + i / 7 * rx * 2, -B.ry + k * B.ry * 0.4 + Math.sin(i * 1.7 + k) * 0.03]), {lw: 2.2, ink: T.skin.shade, seed: 100 + k});
    if (B.facets) { const c = [0.1, -0.1]; [[-0.6, -0.7], [0.7, -0.4], [0.3, 0.8], [-0.8, 0.4]].forEach(([x, y], k) => line(g, [c, [x * B.rx, y * B.ry]], {lw: 1.8, ink: T.skin.shade, sharp: 1, seed: 110 + k})); }
    const ln = T.lifeName;
    if (ln === 'tiger') for (let k = 0; k < 6; k++) { const x = -B.rx * 0.8 + k * B.rx * 0.3; blob(g, [[x - 0.06, -ry], [x + 0.08, -ry], [x + 0.02, -B.ry * 0.35]], '#2b2420', {lw: 0, sharp: 1, seed: 120 + k}); blob(g, [[x - 0.04, ry], [x + 0.1, ry], [x + 0.05, B.ry * 0.5]], '#2b2420', {lw: 0, sharp: 1, seed: 130 + k}); }
    if (ln === 'deer') for (let k = 0; k < 7; k++) { g.fillStyle = 'rgba(255,255,255,0.85)'; g.beginPath(); g.arc(-B.rx * 0.6 + (k % 4) * 0.22, -B.ry * 0.45 + ((k / 4) | 0) * 0.22, 0.05, 0, TAU); g.fill(); }
    if (ln === 'kingfisher') blob(g, ell(B.rx * 0.35, B.ry * 0.55, B.rx * 0.6, B.ry * 0.45), '#f28b30', {lw: 0, seed: 140});
    if (ln === 'owl') for (let k = 0; k < 6; k++) { const x = B.rx * 0.1 + (k % 3) * 0.2, y = B.ry * 0.2 + ((k / 3) | 0) * 0.22; line(g, [[x - 0.07, y - 0.04], [x, y + 0.03], [x + 0.07, y - 0.04]], {lw: 2, ink: T.skin.shade, seed: 150 + k}); }
  }

  // ---------- its parts ----------
  function legs(g, T, B, legH, t, front) {
    const c = S.c, moving = clamp(Math.abs(c.vx) / (R * 1.2), 0, 1), held = c.held, foot = B.ry + legH, col = T.skin.shade;
    const hide = 1 - c.hide;
    if (T.legs === 'legs') {
      const xs = (B.legs || 2) === 4 ? [-0.72, -0.28, 0.28, 0.72] : [-0.4, 0.4];
      xs.forEach((u, i) => {
        if ((i % 2 === 0) !== !front) return;
        const ph = c.walk + i * Math.PI + (front ? 0 : 0.5), sw = held ? Math.sin(t * 14 + i) * 0.14 : Math.sin(ph) * 0.17 * moving;
        const lift = held ? 0 : Math.max(0, -Math.cos(ph)) * 0.08 * moving, lx = u * B.rx;
        const fy = B.ry * 0.7 + (foot - B.ry * 0.7) * hide - lift;
        tube(g, [[lx, B.ry * 0.6], [lx + sw * 0.5, (B.ry * 0.6 + fy) / 2], [lx + sw, fy]], col, 9, 200 + i);
        blob(g, ell(lx + sw + 0.07, fy, 0.14, 0.07), col, {seed: 210 + i});
      });
    } else if (T.legs === 'tentacles' || T.legs === 'curls') {
      if (!front) return;
      const n = 4, curl = T.legs === 'curls';   // kept to a few: a fringe of them looked creepy
      for (let i = 0; i < n; i++) {
        const x0 = (i / (n - 1) - 0.5) * B.rx * 1.3, pts = [];
        let x = x0, y = B.ry * 0.7, a = Math.PI / 2 + (i / (n - 1) - 0.5) * 0.6;
        for (let k = 0; k < 9; k++) {
          pts.push([x, y]);
          a += curl ? (k > 4 ? (i < n / 2 ? 0.45 : -0.45) : Math.sin(t * 2 + i) * 0.12) : Math.sin(t * 3 + i + k * 0.7) * 0.25;
          const st = (legH + 0.5) / 8; x += Math.cos(a) * st; y += Math.sin(a) * st;
        }
        if (!curl) y = Math.min(y, foot);
        tube(g, pts, T.lifeName === 'jellyfish' ? '#f7a8c8' : col, curl ? 8 : 5, 220 + i);
      }
    } else if (T.legs === 'dangle') {
      if (!front) return;
      [-0.25, 0.2].forEach((u, i) => { const sw = Math.sin(t * 3 + i) * 0.06; tube(g, [[u * B.rx, B.ry * 0.8], [u * B.rx + sw, B.ry + legH]], col, 4, 230 + i); });
    } else if (T.legs === 'spring') {   // coiled springs where legs should be
      const xs = (B.legs || 2) === 4 ? [-0.6, -0.2, 0.2, 0.6] : [-0.35, 0.35];
      xs.forEach((u, i) => {
        if ((i % 2 === 0) !== !front) return;
        const lx = u * B.rx, top = B.ry * 0.65, fy = top + (foot - top) * hide, pts = [[lx, top]];
        for (let k = 1; k < 10; k++) pts.push([lx + (k % 2 ? -0.1 : 0.1), top + (fy - top) * k / 10]);
        pts.push([lx, fy]);
        line(g, pts, {lw: 3.4, sharp: 1, seed: 280 + i});
        blob(g, ell(lx + 0.05, fy, 0.14, 0.065), col, {seed: 290 + i});
      });
    } else if (T.legs === 'wheel' && front) {
      const wr = 0.34, cy = foot - wr, ang = c.walk * 0.32 / wr;
      line(g, [[-0.05, B.ry * 0.6], [-0.02, cy]], {lw: 5, seed: 240});
      blob(g, circ(0, cy, wr, 20), null, {lw: 6, seed: 241});
      for (let k = 0; k < 4; k++) { const a = ang + k * Math.PI / 4; line(g, [[Math.cos(a) * wr, cy + Math.sin(a) * wr], [-Math.cos(a) * wr, cy - Math.sin(a) * wr]], {lw: 1.6, seed: 242 + k}); }
      [-1, 1].forEach((s, i) => { const a = ang * 0.5 + i * Math.PI; line(g, [[0, cy], [Math.cos(a) * 0.16, cy + Math.sin(a) * 0.16]], {lw: 3, seed: 250 + i}); });
    }
  }
  // arms, from the lines round: they hang and swing as it walks, and go up when it is held, poked or busy
  function arms(g, T, B, t, front) {
    if (!T.arms) return;
    const c = S.c, side = front ? 1 : -1, moving = clamp(Math.abs(c.vx) / (R * 1.2), 0, 1);
    const up = c.held || now - S.surprise < 0.9 || (S.act && now - S.act.at < S.act.dur);
    const a = up ? -0.85 + Math.sin(t * 9 + side) * 0.35 : 0.95 + Math.sin(t * 1.6 + side) * 0.12 + Math.sin(c.walk + (front ? 0 : Math.PI)) * 0.4 * moving;
    const sx = side * B.rx * 0.88, sy = B.ry * 0.18, dx = Math.cos(a) * side, dy = Math.sin(a), px = -dy, py = dx, L = 0.95;
    const at = (u, w) => [sx + dx * L * u + px * w, sy + dy * L * u + py * w], hx = sx + dx * L, hy = sy + dy * L, main = T.skin.fill[0];
    if (T.arms === 'noodle') {
      tube(g, Array.from({length: 9}, (_, k) => at(k / 8, Math.sin(k / 8 * TAU + t * 5 + side) * 0.09 * (k / 8))), main, 9, 1600 + front);
      blob(g, circ(hx, hy, 0.11, 10), main, {seed: 1602 + front});
    } else if (T.arms === 'zigzag') {
      line(g, Array.from({length: 7}, (_, k) => at(k / 6, k && k < 6 ? (k % 2 ? 0.09 : -0.09) : 0)), {lw: 4.5, sharp: 1, seed: 1604 + front});
      for (const f of [-0.6, 0, 0.6]) line(g, [[hx, hy], [hx + Math.cos(a + f) * side * 0.12, hy + Math.sin(a + f) * 0.12]], {lw: 3, seed: 1606 + front});
    } else {
      line(g, [at(0, 0), at(0.5, 0.07), at(1, 0)], {lw: 3.6, sharp: 1, seed: 1608 + front});
      blob(g, ell(hx + dx * 0.04, hy + dy * 0.04, 0.12, 0.1, a), '#fffdf5', {seed: 1610 + front});
    }
  }
  function tail(g, T, B, t) {
    const kind = T.life && T.life.tail, wagA = acting('wag');
    if (T.lifeName === 'whale') {   // a fluke
      const w = Math.sin(t * 2) * 0.15;
      g.save(); g.translate(-B.rx * 0.9, 0); g.rotate(w);
      blob(g, [[0.1, -0.18], [-0.45, -0.05], [-0.7, -0.45], [-0.62, 0], [-0.7, 0.45], [-0.45, 0.05], [0.1, 0.18]], T.skin.shade, {seed: 300});
      g.restore(); return;
    }
    if (!kind) return;
    const spec = {fox: [0.95, 0.24, '#f08a3c', '#fff'], wolf: [0.85, 0.2, '#8c8f98', '#d9dbe0'], tiger: [1.1, 0.07, '#f28b30', '#2b2420'], deer: [0.3, 0.12, '#a0703f', '#fff']}[kind];
    const [len, w0, col, tip] = spec, wag = Math.sin(t * (wagA >= 0 ? 16 : 2.5)) * (wagA >= 0 ? 0.4 : 0.15);
    g.save(); g.translate(-B.rx * 0.88, B.ry * 0.05); g.rotate(-0.5 + wag);
    const cl = Array.from({length: 7}, (_, i) => { const u = i / 6; return [-u * len, -Math.sin(u * 2.4) * len * 0.45]; });
    const up = [], dn = [];
    cl.forEach(([x, y], i) => { const u = i / 6, w = w0 * Math.sin(Math.PI * (0.25 + u * 0.75)) + 0.02; up.push([x, y - w]); dn.push([x, y + w]); });
    blob(g, up.concat(dn.reverse()), col, {seed: 310});
    const [tx, ty] = cl[6]; blob(g, circ(tx + 0.02, ty, w0 * 0.75 + 0.03, 10), tip, {seed: 311});
    g.restore();
  }
  function backParts(g, T, B, t) {
    const ln = T.lifeName;
    if (ln === 'butterfly') {   // a big pair of wings rising from its back, flapping about their root
      const [rx0, ry0] = topAt(B, -0.25), fl = 0.3 + 0.7 * Math.abs(Math.cos(t * (acting('flap') >= 0 ? 16 : 4)));
      g.save(); g.translate(rx0, ry0 + 0.1); g.scale(fl, 1);
      blob(g, ell(-0.5, -0.62, 0.52, 0.78, -0.55), '#ff9f1c', {seed: 320, pattern: () => { g.fillStyle = '#fff'; for (const [x, y] of [[-0.75, -1.05], [-0.4, -0.95], [-0.8, -0.55]]) { g.beginPath(); g.arc(x, y, 0.08, 0, TAU); g.fill(); } }});
      blob(g, ell(-0.62, 0.0, 0.38, 0.42, 0.5), '#4dabf7', {seed: 321});
      line(g, [[-0.12, -0.3], [-0.6, -0.9]], {lw: 2, ink: '#b35f00', seed: 322});
      g.restore();
    }
    if (ln === 'hummingbird') {   // a wing beating too fast to see, so it is drawn three times
      const [rx0, ry0] = topAt(B, -0.1);
      for (let k = 2; k >= 0; k--) {
        const a = -2.2 + Math.sin(t * 50 - k * 0.6) * 0.75;
        g.save(); g.translate(rx0, ry0 + 0.08); g.rotate(a + Math.PI / 2);
        blob(g, ell(0, -0.55, 0.17, 0.55), k ?'rgba(180,215,255,0.35)' : 'rgba(190,225,255,0.85)', {seed: 330 + k, lw: k ? 0 : 2.2});
        g.restore();
      }
    }
    if (ln === 'elephant') {
      const f = 0.85 + 0.15 * Math.sin(t * 3);
      g.save(); g.translate(B.rx * 0.05, -B.ry * 0.1); g.scale(f, 1);
      blob(g, ell(-0.1, 0.05, 0.36, 0.46, 0.2), T.skin.shade, {seed: 340}); g.restore();
    }
    if (T.thingName === 'sailing ship') {
      const [mx, my] = topAt(B, -0.25), bil = 0.12 * Math.sin(t * 2) + (acting('sail') >= 0 ? 0.25 : 0);
      line(g, [[mx, my + 0.05], [mx, my - 1.15]], {lw: 4, seed: 350});
      const sail = [[mx + 0.04, my - 1.05]]; for (let i = 1; i <= 6; i++) { const u = i / 6; sail.push([mx + 0.04 + (0.62 + bil) * Math.sin(u * Math.PI * 0.5) * (1 - u * 0.3), my - 1.05 + u * 0.85]); }
      sail.push([mx + 0.04, my - 0.15]);
      blob(g, sail, '#fffdf5', {seed: 351});
      blob(g, [[mx, my - 1.15], [mx - 0.3, my - 1.08 + Math.sin(t * 6) * 0.04], [mx, my - 1.0]], '#e4572e', {seed: 352, sharp: 1});
    }
  }
  function shell(g, T, B) {
    if (T.lifeName !== 'turtle') return;
    const pts = []; for (let i = 0; i <= 14; i++) { const a = Math.PI + i / 14 * Math.PI; pts.push([-B.rx * 0.12 + Math.cos(a) * B.rx * 0.95, -B.ry * 0.05 + Math.sin(a) * B.ry * 1.05]); }
    blob(g, pts, '#6bab5a', {seed: 360, pattern: () => { for (let k = 0; k < 3; k++) blob(g, ell(-B.rx * 0.7 + k * B.rx * 0.55, -B.ry * 0.5, 0.2, 0.17, 0, 6), null, {lw: 2, ink: '#3f7a35', seed: 361 + k, sharp: 1}); }});
  }
  function face(g, T, B, t, legH) {
    const c = S.c, ln = T.lifeName, mood = T.mood || {}, hide = c.hide;
    const sur = now - S.surprise < 0.6, er0 = 0.16 * (T.life && T.life.eye || 1) * (sur ? 1.25 : 1);
    const ex1 = ln === 'owl' ? B.rx * 0.08 : B.rx * 0.18, ex2 = B.rx * 0.6, ey = -B.ry * 0.3 + hide * B.ry * 0.25;
    // where it is looking: mostly ahead, glancing about now and then
    let lx = 0.6 + 0.35 * Math.sin(now * 0.45 + S.seed % 5), ly = 0.1 + 0.3 * Math.sin(now * 0.31);
    if (mood.jitter) { lx += (h1(bf * 3) - 0.5) * 0.6; ly += (h1(bf * 5) - 0.5) * 0.6; }
    const ll = Math.hypot(lx, ly); if (ll > 1) { lx /= ll; ly /= ll; }
    const blink = ((now + (S.seed % 7)) % 3.9) < 0.13 || acting('zzz') >= 0 || acting('hide') >= 0;
    const eye = (x, y, er, k) => {
      if (blink) { line(g, M ? [[x - er * 0.5, y], [x + er * 0.5, y]] : [[x - er, y], [x, y + er * 0.35], [x + er, y]], {lw: 3, seed: 400 + k}); return; }
      if (M) {   // just a dot of ink, looking about; a flat line over it when it is sleepy
        const goog = T.eyes === 'googly', ox = goog ? Math.sin(now * 6 + k * 2.1) * 0.3 : lx * 0.35, oy = goog ? 0.3 : ly * 0.35;
        g.fillStyle = INK; g.beginPath(); g.arc(x + ox * er, y + oy * er, er * (sur ? 0.38 : 0.5), 0, TAU); g.fill();
        if (mood.lid && !sur) line(g, [[x - er * 0.75, y - er * 0.62], [x + er * 0.75, y - er * 0.62]], {lw: 2.6, seed: 407 + k});
        return;
      }
      blob(g, circ(x, y, er, 14), mood.glowEyes ? '#ffe680' : '#fff', {seed: 401 + k, lw: 2.6});
      if (mood.glowEyes) { g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(x, y, 0, x, y, er * 3); gr.addColorStop(0, 'rgba(255,230,120,0.35)'); gr.addColorStop(1, 'rgba(255,230,120,0)'); g.fillStyle = gr; g.fillRect(x - er * 3, y - er * 3, er * 6, er * 6); g.restore(); }
      const goog = T.eyes === 'googly', pr = er * (sur ? 0.28 : goog ? 0.38 : 0.45);
      // googly pupils rattle around loose and settle low; the rest look where it is looking
      const ox = goog ? lx * 0.3 + Math.sin(now * 6 + k * 2.1) * 0.5 : lx * 0.84, oy = goog ? 0.45 + Math.cos(now * 4.3 + k) * 0.35 : ly * 0.84;
      const px = x + ox * er * 0.5, py = y + oy * er * 0.5;
      g.fillStyle = INK; g.beginPath(); g.arc(px, py, pr, 0, TAU); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(px - pr * 0.35, py - pr * 0.35, pr * 0.3, 0, TAU); g.fill();
      if (mood.lid && !sur) { blob(g, [[x - er * 1.05, y - er * 1.1], [x + er * 1.05, y - er * 1.1], [x + er * 1.05, y - er * (1 - 2 * mood.lid)], [x - er * 1.05, y - er * (1 - 2 * mood.lid)]], typeof T.skin.fill[0] === 'string' ? T.skin.fill[0] : '#ccc', {seed: 405 + k, sharp: 1, lw: 0}); line(g, [[x - er, y - er * (1 - 2 * mood.lid)], [x + er, y - er * (1 - 2 * mood.lid)]], {lw: 2.6, seed: 407 + k}); }
    };
    // ears, tufts, antlers, crests: what grows from the top of its head
    const top = (u, pts, fill, seed) => { const [x, y] = topAt(B, u); blob(g, pts.map(([a, b]) => [x + a, y + b]), fill, {seed, sharp: 1}); };
    if (ln === 'fox' || ln === 'wolf') { const col = ln === 'fox' ? '#f08a3c' : '#8c8f98'; top(0.05, [[-0.15, 0.05], [-0.02, -0.42], [0.14, 0.05]], col, 500); top(0.5, [[-0.14, 0.05], [0.02, -0.4], [0.15, 0.05]], col, 501); }
    if (ln === 'owl') { top(-0.1, [[-0.1, 0.04], [-0.22, -0.3], [0.1, 0.0]], T.skin.shade, 502); top(0.55, [[-0.1, 0.0], [0.2, -0.3], [0.1, 0.05]], T.skin.shade, 503); }
    if (ln === 'tiger') { const [a, b] = topAt(B, 0.1), [d, e] = topAt(B, 0.55); blob(g, circ(a, b, 0.13, 10), '#f28b30', {seed: 504}); blob(g, circ(d, e, 0.13, 10), '#f28b30', {seed: 505}); }
    if (ln === 'deer') {
      for (const [u, s] of [[0.0, 506], [0.45, 507]]) {
        const [x, y] = topAt(B, u), lean = u < 0.2 ? -1 : 1;
        tube(g, [[x, y + 0.05], [x + lean * 0.12, y - 0.4], [x + lean * 0.3, y - 0.75]], '#a0703f', 6, s);
        tube(g, [[x + lean * 0.08, y - 0.3], [x + lean * 0.3, y - 0.45]], '#a0703f', 5, s + 10);
        tube(g, [[x + lean * 0.18, y - 0.55], [x + lean * 0.05, y - 0.85]], '#a0703f', 4, s + 20);
      }
      const twitch = acting('listen') >= 0 ? Math.sin(now * 20) * 0.3 : 0;
      g.save(); const [ex, eyy] = topAt(B, 0.75); g.translate(ex, eyy); g.rotate(0.9 + twitch); blob(g, ell(0, -0.15, 0.08, 0.18), T.skin.shade, {seed: 508}); g.restore();
    }
    if (ln === 'kingfisher') for (let k = 0; k < 3; k++) { const [x, y] = topAt(B, 0.1 + k * 0.12); tube(g, [[x, y], [x - 0.15 - k * 0.04, y - 0.28 + k * 0.05]], '#2f7fd1', 6, 510 + k); }
    if (ln === 'jellyfish') { const [x, y] = topAt(B, 0.2); for (let k = 0; k < 3; k++) { g.fillStyle = 'rgba(255,255,255,0.5)'; g.beginPath(); g.arc(x - 0.3 + k * 0.25, y + 0.25, 0.06, 0, TAU); g.fill(); } }
    if (ln === 'butterfly') for (const u of [0.25, 0.45]) { const [x, y] = topAt(B, u); line(g, [[x, y], [x + 0.1, y - 0.3], [x + 0.22, y - 0.42]], {lw: 2.2, seed: 520 + u * 10}); g.fillStyle = INK; g.beginPath(); g.arc(x + 0.22, y - 0.42, 0.045, 0, TAU); g.fill(); }
    // mood on its head
    if (mood.flame) {
      const [x, y] = topAt(B, 0.2), fl = 1 + 0.15 * Math.sin(now * 13) + 0.1 * Math.sin(now * 7.3);
      const pts = [[x - 0.22, y + 0.05], [x - 0.18, y - 0.25 * fl], [x - 0.05, y - 0.15], [x, y - 0.5 * fl], [x + 0.08, y - 0.2], [x + 0.2, y - 0.32 * fl], [x + 0.22, y + 0.05]];
      blob(g, pts, '#ff7b22', {seed: 530}); blob(g, pts.map(([a, b]) => [x + (a - x) * 0.5, y + (b - y) * 0.55]), '#ffd23f', {seed: 531, lw: 0});
    }
    // things that live on its head
    const tn = T.thingName;
    if (tn === 'teapot') { const [x, y] = topAt(B, 0.05); blob(g, [[x - 0.3, y + 0.04], [x - 0.22, y - 0.14], [x + 0.22, y - 0.14], [x + 0.3, y + 0.04]], '#e9e4d6', {seed: 540}); blob(g, circ(x, y - 0.22, 0.08, 8), '#e9e4d6', {seed: 541}); }
    if (tn === 'lighthouse') {
      const [x, y] = topAt(B, 0.15), on = acting('beam') >= 0;
      for (let k = 0; k < 3; k++) blob(g, [[x - 0.13 + k * 0.02, y - k * 0.15 + 0.03], [x + 0.13 - k * 0.02, y - k * 0.15 + 0.03], [x + 0.11 - k * 0.02, y - (k + 1) * 0.15], [x - 0.11 + k * 0.02, y - (k + 1) * 0.15]], k % 2 ? '#fff' : '#e4572e', {seed: 550 + k, sharp: 1});
      const ly2 = y - 0.55; blob(g, [[x - 0.09, y - 0.45], [x + 0.09, y - 0.45], [x + 0.09, ly2 - 0.06], [x - 0.09, ly2 - 0.06]], '#ffe066', {seed: 553, sharp: 1});
      blob(g, [[x - 0.12, ly2 - 0.06], [x, ly2 - 0.2], [x + 0.12, ly2 - 0.06]], '#e4572e', {seed: 554, sharp: 1});
      const a = now * (on ? 4 : 1.2), len = 3.2;
      g.save(); if (M) g.globalAlpha = 0; g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,225,110,${on ? 0.4 : 0.18})`;
      g.beginPath(); g.moveTo(x, ly2); g.lineTo(x + Math.cos(a - 0.12) * len, ly2 + Math.sin(a - 0.12) * len * 0.35); g.lineTo(x + Math.cos(a + 0.12) * len, ly2 + Math.sin(a + 0.12) * len * 0.35); g.fill(); g.restore();
    }
    if (tn === 'lanterns') {
      const [x, y] = topAt(B, 0.5), sw = Math.sin(now * 1.6) * 0.05, lx2 = x + 0.75 + sw, ly2 = y - 0.55;
      line(g, [[x, y], [x + 0.25, y - 0.65], [x + 0.65, y - 0.8], [lx2, ly2 - 0.2]], {lw: 2.6, seed: 560});
      const on = acting('glow') >= 0 ? 1.8 : 1;
      g.save(); if (M) g.globalAlpha = 0; g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(lx2, ly2, 0, lx2, ly2, 0.6 * on); gr.addColorStop(0, 'rgba(255,200,90,0.55)'); gr.addColorStop(1, 'rgba(255,200,90,0)'); g.fillStyle = gr; g.fillRect(lx2 - 1.2, ly2 - 1.2, 2.4, 2.4); g.restore();
      blob(g, ell(lx2, ly2, 0.15, 0.2), '#e8483b', {seed: 561}); line(g, [[lx2, ly2 - 0.2], [lx2, ly2 + 0.2]], {lw: 1.6, seed: 562}); line(g, [[lx2 - 0.08, ly2 - 0.17], [lx2 - 0.08, ly2 + 0.17]], {lw: 1.4, seed: 563});
    }
    if (tn === 'paper umbrella') {
      const [x, y] = topAt(B, -0.05), sp = acting('spin') >= 0 ? now * 14 : now * 0.6, cy = y - 0.85;
      line(g, [[x, y + 0.05], [x, cy]], {lw: 3.5, seed: 570});
      const can = []; for (let i = 0; i <= 12; i++) { const u = i / 12; can.push([x - 0.95 + u * 1.9, cy + 0.18 - Math.sin(u * Math.PI) * 0.42 + (i % 2 ? 0.05 : 0)]); }
      blob(g, can, '#e4572e', {seed: 571, pattern: () => { for (let k = 0; k < 6; k++) { const rx = Math.sin(sp + k * Math.PI / 6) * 0.95; line(g, [[x, cy - 0.24], [x + rx, cy + 0.2]], {lw: 1.6, ink: '#9b2c13', seed: 572 + k}); } }});
      blob(g, circ(x, cy - 0.27, 0.05, 6), '#e4572e', {seed: 580});
    }
    if (tn === 'typewriter') {
      const [x, y] = topAt(B, -0.3);
      blob(g, [[x - 0.28, y + 0.08], [x + 0.28, y + 0.08], [x + 0.3, y - 0.55], [x - 0.26, y - 0.58]], '#fffdf5', {seed: 590, sharp: 1});
      for (let k = 0; k < 4; k++) line(g, [[x - 0.18, y - 0.42 + k * 0.1], [x + 0.08 + h1(k * 3) * 0.12, y - 0.42 + k * 0.1]], {lw: 1.4, ink: '#8a8f99', seed: 591 + k});
    }
    // eyes: how many and where comes from the dots round; a telescope can take the place of one
    const ET = T.eyes, mid = (ex1 + ex2) / 2;
    let list;
    if (ET === 'one') list = [[mid, ey - 0.04, Math.min(er0 * 1.9, 0.45)]];
    else if (ET === 'three') list = [[ex1 - 0.03, ey + 0.05, er0 * 0.85], [mid, ey - 0.27, er0 * 0.85], [ex2 + 0.03, ey + 0.05, er0 * 0.85]];
    else if (ET === 'googly') list = [[ex1 - 0.03, ey - 0.03, er0 * 1.45], [ex2 + 0.05, ey + 0.05, er0 * 0.8]];
    else if (ET === 'stalks') list = [0.05, 0.5].map((u, k) => {
      const [x, y] = topAt(B, u), sw = Math.sin(now * 2.2 + k * 2) * 0.12, tx = x + sw + (k ? 0.14 : -0.14), ty = y - 0.62 + hide * 0.5;
      tube(g, [[x, y + 0.08], [x + sw * 0.4, y - 0.3 + hide * 0.3], [tx, ty]], T.skin.fill[0], 7, 595 + k);
      return [tx, ty, er0 * 0.95];
    });
    else list = [[ex1, ey, er0], [ex2, ey - 0.02, er0]];
    const last = tn === 'observatory' ? list.pop() : null;
    list.forEach(([x, y, r], k) => eye(x, y, r, k));
    if (last) {
      const sg = acting('stargaze'), ext = sg >= 0 ? 0.2 * Math.sin(sg * Math.PI) : 0, a = -0.55, L = 0.55 + ext;
      const x0 = last[0] - 0.1, y0 = last[1] + 0.05, x1 = x0 + Math.cos(a) * L, y1 = y0 + Math.sin(a) * L;
      tube(g, [[x0, y0], [x1, y1]], '#c9a227', 16, 600);
      eye(x1 + 0.03, y1 - 0.02, last[2] * 0.75, 8);
      if (sg >= 0) for (let k = 0; k < 4; k++) { const d = 0.3 + sg * 0.8 + k * 0.15, sx = x1 + Math.cos(a + (k - 1.5) * 0.35) * d, sy = y1 + Math.sin(a + (k - 1.5) * 0.35) * d; line(g, [[sx - 0.06, sy], [sx + 0.06, sy]], {lw: 2.4, ink: '#c9a227', seed: 610 + k}); line(g, [[sx, sy - 0.06], [sx, sy + 0.06]], {lw: 2.4, ink: '#c9a227', seed: 620 + k}); }
    }
    // snouts, beaks, trunks
    const fx = B.rx * 0.9, fy = -B.ry * 0.12 + hide * B.ry * 0.25;
    if (ln === 'owl') blob(g, [[B.rx * 0.32, ey + 0.12], [B.rx * 0.46, ey + 0.12], [B.rx * 0.39, ey + 0.32]], '#f2b13a', {seed: 630, sharp: 1});
    if (ln === 'hummingbird') line(g, [[fx, fy - 0.05], [fx + 0.85, fy + 0.02]], {lw: 3.5, seed: 631});
    if (ln === 'kingfisher') blob(g, [[fx - 0.05, fy - 0.14], [fx + 0.7, fy], [fx - 0.05, fy + 0.08]], '#2b2420', {seed: 632, sharp: 1});
    if (ln === 'wolf' || ln === 'fox') { blob(g, [[fx - 0.15, fy - 0.12], [fx + 0.32, fy - 0.02], [fx + 0.3, fy + 0.12], [fx - 0.15, fy + 0.16]], ln === 'fox' ? '#f08a3c' : '#a6a9b1', {seed: 633}); g.fillStyle = INK; g.beginPath(); g.arc(fx + 0.32, fy + 0.02, 0.06, 0, TAU); g.fill(); }
    if (ln === 'tiger') for (let k = 0; k < 3; k++) line(g, [[fx - 0.05, fy + 0.05 + k * 0.06], [fx + 0.35, fy - 0.05 + k * 0.1]], {lw: 1.6, seed: 634 + k});
    if (ln === 'elephant') {
      const tr = acting('trumpet'), up = tr >= 0 ? Math.sin(tr * Math.PI) : 0, sw = Math.sin(now * 1.5) * 0.12;
      tube(g, [[fx - 0.1, fy], [fx + 0.25, fy + 0.15 - up * 0.4], [fx + 0.35 + sw, fy + 0.5 - up * 1.0], [fx + 0.28 + sw * 1.5, fy + 0.75 - up * 1.3]], typeof T.skin.fill[0] === 'string' ? T.skin.fill[0] : '#ccc', 15, 640);
      line(g, [[fx - 0.1, fy + 0.2], [fx + 0.15, fy + 0.32], [fx + 0.2, fy + 0.22]], {lw: 4.5, ink: '#fffdf5', seed: 641});
    }
    if (tn === 'teapot') tube(g, [[B.rx * 0.75, B.ry * 0.3], [B.rx + 0.25, B.ry * 0.05], [B.rx + 0.45, -B.ry * 0.35]], '#e9e4d6', 14, 650);
    // mouth
    const mx = B.rx * (ln === 'owl' ? 0.42 : 0.48), my = B.ry * 0.12 + hide * B.ry * 0.15, A = S.act && ACTS[S.act.kind];
    const open = sur || (A && A.open) || acting('trumpet') >= 0;
    if (open) blob(g, ell(mx, my, 0.1, acting('yawn') >= 0 ? 0.17 : 0.12), '#6b2433', {seed: 660});
    else if (mood.grin || tn === 'typewriter') {
      line(g, [[mx - 0.2, my - 0.03], [mx, my + 0.08], [mx + 0.2, my - 0.03]], {lw: 2.6, seed: 661});
      if (tn === 'typewriter') for (let k = 0; k < 4; k++) blob(g, [[mx - 0.17 + k * 0.09, my + 0.05], [mx - 0.1 + k * 0.09, my + 0.05], [mx - 0.1 + k * 0.09, my + 0.13], [mx - 0.17 + k * 0.09, my + 0.13]], '#fffdf5', {seed: 662 + k, sharp: 1, lw: 1.8});
    } else line(g, [[mx - 0.1, my], [mx, my + 0.06], [mx + 0.1, my]], {lw: 2.6, seed: 670});
    if (acting('blush') >= 0 || sur && mood.shy) for (const x of [ex1 - 0.05, ex2 + 0.12]) { g.fillStyle = M ? `rgba(${accRGB},0.6)` : 'rgba(255,110,140,0.45)'; g.beginPath(); g.ellipse(x, ey + er0 + 0.1, 0.12, 0.06, 0, 0, TAU); g.fill(); }
    if (T.thing && tn === 'bicycle') { const [x, y] = topAt(B, -0.5); blob(g, circ(x, y - 0.08, 0.1, 10), '#ffd23f', {seed: 680}); }
  }
  // effects that need no text, drawn in its own space
  function effects(g, T, B, t) {
    const k = S.act && S.act.kind, u = k ? (now - S.act.at) / S.act.dur : 0, fx = B.rx * 0.9, fy = -B.ry * 0.12;
    if (k === 'steam') for (let i = 0; i < 6; i++) { const q = (u * 3 + i / 6) % 1, x = B.rx + 0.45 + q * 0.3 + Math.sin(q * 6 + i) * 0.1, y = -B.ry * 0.4 - q * 1.2; blob(g, circ(x, y, 0.08 + q * 0.12, 9), `rgba(255,255,255,${0.9 * (1 - q)})`, {seed: 700 + i, ink: `rgba(38,40,45,${0.5 * (1 - q)})`, lw: 1.8}); }
    if (k === 'spout') for (let i = 0; i < 9; i++) { const q = clamp(u * 1.5 - i * 0.04, 0, 1), a = -Math.PI / 2 + (i - 4) * 0.18, [x, y] = topAt(B, 0.2), d = q * 1.3; g.fillStyle = M ? ACC : '#4dabf7'; g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d + q * q * 0.8, 0.05, 0, TAU); g.fill(); }
    if (k === 'ink') for (const [x, y, s] of S.ink) { const q = u; blob(g, circ(-B.rx - 0.3 + x * 1.5 - q * 0.5, B.ry * 0.3 + y, s * (0.5 + q), 10), `rgba(40,40,60,${0.75 * (1 - q)})`, {lw: 0, seed: 710}); }
    if (k === 'pulse') { const q = Math.sin(u * Math.PI * 4); S.c.sq = 0.12 * q; }
    if (k === 'zap') for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + now * 3, r0 = Math.max(B.rx, B.ry) + 0.1; line(g, [[Math.cos(a) * r0, Math.sin(a) * r0], [Math.cos(a + 0.1) * (r0 + 0.2), Math.sin(a + 0.1) * (r0 + 0.2)], [Math.cos(a - 0.05) * (r0 + 0.32), Math.sin(a - 0.05) * (r0 + 0.32)], [Math.cos(a + 0.08) * (r0 + 0.5), Math.sin(a + 0.08) * (r0 + 0.5)]], {lw: 3, ink: '#ff3df2', sharp: 1, seed: 720 + i}); }
    if (k === 'sparkle') for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + 0.4, d = Math.max(B.rx, B.ry) + 0.25 + u * 0.4, x = Math.cos(a) * d, y = Math.sin(a) * d * 0.8 - 0.2, s = 0.1 * Math.sin(u * Math.PI); line(g, [[x - s, y], [x + s, y]], {lw: 2.6, ink: '#f2b13a', seed: 730 + i}); line(g, [[x, y - s], [x, y + s]], {lw: 2.6, ink: '#f2b13a', seed: 740 + i}); }
    if (k === 'flame') { const L = 1.6 * Math.sin(u * Math.PI), mx = B.rx * 0.6, my = B.ry * 0.12; const pts = [[mx, my - 0.05]]; for (let i = 1; i <= 6; i++) pts.push([mx + i / 6 * L, my - 0.05 - i / 6 * 0.35 * L + Math.sin(now * 20 + i) * 0.05]); for (let i = 6; i >= 1; i--) pts.push([mx + i / 6 * L, my + 0.05 + i / 6 * 0.3 * L + Math.sin(now * 17 + i) * 0.05]); if (L > 0.05) { blob(g, pts, '#ff7b22', {seed: 750}); blob(g, pts.map(([x, y]) => [mx + (x - mx) * 0.6, my + (y - my) * 0.5]), '#ffd23f', {seed: 751, lw: 0}); } }
    if (k === 'glow') { /* the lantern flares: drawn with it */ }
  }

  // ---------- the egg: plain, speckled, growing a little each round, rocking now and then ----------
  const EGG = ell(0, 0, 0.7, 0.9, 0, 24);
  function egg(g, t, crack) {
    const c = S.c, s = 0.62 + 0.38 * sm(clamp(S.grow, 0, 1));
    g.fillStyle = 'rgba(38,40,45,0.12)'; g.beginPath(); g.ellipse(c.x, G + 3, R * 0.6 * s, R * 0.12, 0, 0, TAU); g.fill();
    g.save(); g.translate(c.x, c.y); g.scale(R * s, R * s); g.translate(0, -0.9);
    g.rotate(crack >= 0 ? 0.1 * Math.sin(t * 38) * (0.3 + crack) : 0.12 * Math.sin(t * 9) * Math.max(0, Math.sin(t * 0.9)) ** 3);
    blob(g, EGG, M ? PAPER_M : '#f3ead6', {seed: 1, lw: 3, pattern: () => { for (let i = 0; i < 12; i++) { const [x, y, k] = spots[i]; g.fillStyle = M ? 'rgba(38,40,45,0.4)' : '#d8c9a8'; g.beginPath(); g.arc(x * 0.5, y * 0.7, (0.03 + k * 0.04) * (M ? 0.45 : 1), 0, TAU); g.fill(); } }});
    if (crack >= 0) {   // a crack runs round its middle
      const n = Math.max(2, Math.ceil(crack * 9)), pts = [];
      for (let i = 0; i < n; i++) { const u = i / 8; pts.push([-0.7 + u * 1.4, -0.08 + (i % 2 ? -0.1 : 0.06)]); }
      line(g, pts, {lw: 3, sharp: 1, seed: 40});
    }
    g.restore();
  }
  // the two halves of the shell flying off as it comes out
  function shells(g, t) {
    const u = (now - S.hatchAt - CRACK) / 0.9; if (u < 0 || u > 1) return;
    const save = P; P = 1;
    for (const side of [-1, 1]) {
      g.save(); g.globalAlpha = 1 - u;
      g.translate(Wc / 2 + side * R * (0.3 + u * 1.8), G - R * 0.9 - R * 1.8 * u + R * 2.6 * u * u); g.rotate(side * u * 4); g.scale(R * 0.62, R * 0.62);
      const half = [[-0.7, 0], ...Array.from({length: 9}, (_, i) => { const a = Math.PI + i / 8 * Math.PI; return [Math.cos(a) * 0.7, Math.sin(a) * 0.9]; }), [0.7, 0], [0.45, -0.12], [0.2, 0.05], [-0.1, -0.12], [-0.4, 0.05]];
      P = 1 / (R * 0.62);
      blob(g, side < 0 ? half : half.map(([x, y]) => [x, -y]), '#f3ead6', {seed: 50 + side, sharp: 1});
      g.restore();
    }
    P = save;
  }
  function drawCreature(g, W, H, t) {
    const c = S.c, T = traits();
    const crack = S.hatched ? (now - S.hatchAt) / CRACK : -1;
    if (!S.hatched || crack < 1) { egg(g, t, crack); return; }
    const B = T.body || {rx: 0.7, ry: 0.9}, legH = T.body ? legHFor(T) : 0;
    // its shadow on the ground, smaller the higher it is
    const lift = clamp((G - c.y) / (R * 3), 0, 1);
    g.fillStyle = `rgba(38,40,45,${0.12 * (1 - lift * 0.7)})`; g.beginPath(); g.ellipse(c.x, G + 3, R * B.rx * (1 - lift * 0.4), R * 0.14, 0, 0, TAU); g.fill();
    const fs = Math.abs(c.faceS) < 0.08 ? 0.08 * (Math.sign(c.faceS) || 1) : c.faceS;
    const st = c.held ? clamp(Math.abs(c.vy) / (R * 40), 0, 0.2) : 0;
    const sx = (1 + c.sq) * (1 - st * 0.5), sy = (1 - c.sq) * (1 + st);
    let tilt = c.held ? clamp(c.vx / (R * 40), -0.35, 0.35) : 0;
    if (acting('howl') >= 0) tilt -= 0.3 * Math.sin(acting('howl') * Math.PI) * Math.sign(fs);
    if (acting('yawn') >= 0) S.c.sq = -0.12 * Math.sin(acting('yawn') * Math.PI);
    g.save();
    g.translate(c.x, c.y); g.rotate(tilt); g.scale(R * fs * sx, R * sy); g.translate(0, -(B.ry + legH));
    anchor.head = [c.x + fs * B.rx * 0.4 * R * sx, c.y - (B.ry * 2 + legH + 0.2) * R * sy];
    const neon = T.mood && T.mood.jitter;
    tail(g, T, B, t); backParts(g, T, B, t); legs(g, T, B, legH, t, false); arms(g, T, B, t, false);
    if (neon && !M) { g.shadowColor = '#ff3df2'; g.shadowBlur = 12; }
    const pts = bodyPts(B, T, t);
    blob(g, pts, skinFill(g, T, -B.ry, B.ry), {seed: 10, lw: 3.2, sharp: !!(B.sharp || B.spiky), pattern: () => pattern(g, T, B, t)});
    g.shadowBlur = 0;
    if (T.skin.pat === 'fuzz') for (let i = 0; i < pts.length; i += 2) { const [x, y] = pts[i], l = Math.hypot(x, y) || 1; line(g, [[x, y], [x + x / l * 0.12, y + y / l * 0.12]], {lw: 2, ink: '#9aa3b0', seed: 800 + i}); }
    if (B.grass) for (let i = 0; i < 9; i++) { const u = -0.8 + i * 0.2, [x, y] = topAt(B, u), sw = Math.sin(t * 2 + i) * 0.05; line(g, [[x - 0.05, y + 0.03], [x - 0.08 + sw, y - 0.2], [x, y], [x + 0.06 + sw, y - 0.22], [x + 0.05, y + 0.03]], {lw: 2.2, ink: '#3f9142', sharp: 1, seed: 810 + i}); }
    if (B.crater) { const [x, y] = topAt(B, 0); blob(g, ell(x, y + 0.05, 0.22, 0.07), '#ff7b22', {seed: 820}); for (let i = 0; i < 3; i++) { const q = (t * 0.4 + i / 3) % 1; blob(g, circ(x + Math.sin(q * 5 + i) * 0.1, y - 0.15 - q * 0.9, 0.07 + q * 0.12, 9), `rgba(200,200,205,${0.8 * (1 - q)})`, {seed: 821 + i, lw: 1.6, ink: `rgba(38,40,45,${0.5 * (1 - q)})`}); } }
    if (B.drips) for (let i = 0; i < 3; i++) { const x = -0.45 + i * 0.4, q = (t * 0.35 + i * 0.37) % 1, L = 0.08 + q * 0.25, yb = B.ry * Math.sqrt(Math.max(0, 1 - (x / B.rx) ** 2)) - 0.03; blob(g, [[x - 0.07, yb], [x + 0.07, yb], [x + 0.05, yb + L], [x, yb + L + 0.07], [x - 0.05, yb + L]], skinFill(g, T, -B.ry, B.ry), {seed: 830 + i}); }
    shell(g, T, B);
    legs(g, T, B, legH, t, true);
    arms(g, T, B, t, true);
    face(g, T, B, t, legH);
    effects(g, T, B, t);
    g.restore();
  }

  // words it says, and the Zs of sleep, are written the right way round whichever way it faces
  function bubble(g, s, x, y, m) {
    const size = clamp(m * 0.035, 16, 30); g.font = '700 ' + size + 'px ' + FONT;
    const w = g.measureText(s).width + size * 1.1, h = size * 1.5, save = P; P = 1;
    const bx = clamp(x - w / 2, 8, Wc - w - 8), by = Math.max(8, y - h - 18);
    blob(g, [[bx, by], [bx + w, by], [bx + w, by + h], [x + 10, by + h], [x - 2, by + h + 16], [x - 8, by + h], [bx, by + h]], '#fffdf5', {seed: 900, sharp: 1});
    text(g, s, bx + w / 2, by + h / 2 + 1, size, {bold: 1});
    P = save;
  }
  function speech(g, W, H, t) {
    if (M) return;   // the minimal one keeps its thoughts to itself
    const m = Math.min(W, H), [x, y] = anchor.head, A = S.act && ACTS[S.act.kind];
    if (!A) return;
    const u = (now - S.act.at) / S.act.dur;
    if (A.say && u < 0.9) bubble(g, A.say, x, y, m);
    if (A.type) { const n = Math.floor((now - S.act.at) * 9); bubble(g, S.act.word.slice(0, n) + (n < S.act.word.length || (now * 2 | 0) % 2 ? '_' : ''), x, y, m); }
    if (S.act.kind === 'zzz') for (let i = 0; i < 3; i++) { const q = (u * 2 + i / 3) % 1; g.globalAlpha = 1 - q; text(g, 'z', x + 10 + q * 40 + i * 6, y - q * 60, clamp(m * 0.03, 14, 26) * (0.7 + q * 0.6), {bold: 1, col: '#6a6c70'}); g.globalAlpha = 1; }
  }

  // ---------- the page it lives on ----------
  function dotGrid(g, x0, y0, W, H) {   // the minimal page: a faint dot grid instead of ruled lines
    g.fillStyle = 'rgba(38,40,45,0.17)'; g.beginPath();
    for (let y = y0 + 22; y < y0 + H; y += 28) for (let x = x0 + 22; x < x0 + W; x += 28) g.rect(x, y, 1.5, 1.5);
    g.fill();
  }
  function paper(g, W, H) {
    if (M) { g.fillStyle = PAPER_M; g.fillRect(0, 0, W, H); dotGrid(g, 0, 0, W, H); return; }
    g.fillStyle = PAPER; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(90,130,200,0.13)'; g.lineWidth = 1;
    g.beginPath(); for (let y = 34; y < H; y += 30) { g.moveTo(0, y + 0.5); g.lineTo(W, y + 0.5); } g.stroke();
    g.strokeStyle = 'rgba(220,80,80,0.2)'; g.beginPath(); g.moveTo(58.5, 0); g.lineTo(58.5, H); g.stroke();
  }
  function scene(g, W, H, t) {
    const save = P; P = 1; const m = Math.min(W, H), L = S.layers, quiet = M ? 0.5 : 1;   // minimal scenery stays in the background
    g.save();
    if (L.sky) {
      g.globalAlpha = fadeIn(L.sky, t) * 0.8 * quiet;
      switch (L.sky.name) {
        case 'sunset': { const x = W * 0.8, y = H * 0.2, rr = m * 0.06; blob(g, circ(x, y, rr, 16), '#ffb347', {seed: 1000}); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + t * 0.1; line(g, [[x + Math.cos(a) * rr * 1.3, y + Math.sin(a) * rr * 1.3], [x + Math.cos(a) * rr * 1.75, y + Math.sin(a) * rr * 1.75]], {lw: 2.4, ink: '#f08a3c', seed: 1001 + i}); } break; }
        case 'milky way': for (const [x, y, s] of sceneStars) { const px = x * W, py = y * H, k = 2 + s * 5; line(g, [[px - k, py], [px + k, py]], {lw: 1.6, ink: '#7d84c9', seed: 1020}); line(g, [[px, py - k], [px, py + k]], {lw: 1.6, ink: '#7d84c9', seed: 1021}); } break;
        case 'aurora': ['#4fd1a8', '#a17cff', '#7be495'].forEach((col, k) => line(g, Array.from({length: 16}, (_, i) => [i / 15 * W, H * (0.1 + k * 0.05) + Math.sin(i * 0.8 + t * 0.8 + k) * H * 0.02]), {lw: 4, ink: col, seed: 1030 + k})); break;
        case 'lightning': { const x = W * 0.22, y = H * 0.14; blob(g, [[x - 70, y + 20], [x - 60, y - 10], [x - 20, y - 30], [x + 20, y - 25], [x + 60, y - 5], [x + 70, y + 20]], '#c9cdd4', {seed: 1040}); if (t % 3.2 < 0.3) line(g, [[x, y + 22], [x - 18, y + 70], [x + 8, y + 70], [x - 12, y + 130]], {lw: 3, ink: '#e0a800', sharp: 1, seed: 1041}); break; }
        case 'fog': for (let k = 0; k < 4; k++) { const cx = ((0.15 + k * 0.25 + t * 0.005) % 1.1) * W, cy = H * (0.12 + (k % 2) * 0.1); line(g, Array.from({length: 18}, (_, i) => { const a = i / 17 * TAU * 1.6, rr = 4 + i * 1.8; return [cx + Math.cos(a) * rr * 1.6, cy + Math.sin(a) * rr]; }), {lw: 2, ink: '#9aa3b0', seed: 1050 + k}); } break;
        case 'rainbow': ['#ff6b6b', '#ffa94d', '#ffe066', '#69db7c', '#4dabf7', '#9775fa'].forEach((col, k) => { const rr = m * (0.5 - k * 0.025); line(g, Array.from({length: 20}, (_, i) => { const a = Math.PI + i / 19 * Math.PI; return [W * 0.72 + Math.cos(a) * rr, G + Math.sin(a) * rr]; }), {lw: 5, ink: col, seed: 1060 + k}); }); break;
        case 'clouds': for (let k = 0; k < 3; k++) { const cx = ((0.1 + k * 0.35 + t * 0.006 * (1 + k * 0.3)) % 1.2 - 0.05) * W, cy = H * (0.1 + k * 0.07), s = m * 0.05; blob(g, [[cx - s * 1.6, cy + s * 0.4], [cx - s * 1.4, cy - s * 0.2], [cx - s * 0.6, cy - s * 0.7], [cx + s * 0.3, cy - s * 0.8], [cx + s * 1.1, cy - s * 0.3], [cx + s * 1.6, cy + s * 0.4]], '#fff', {seed: 1070 + k}); } break;
      }
    }
    if (L.light) {
      g.globalAlpha = fadeIn(L.light, t) * 0.85 * quiet;
      switch (L.light.name) {
        case 'candlelight': { const x = W * 0.12, fl = 1 + 0.15 * Math.sin(t * 11); blob(g, [[x - 10, G], [x - 10, G - 46], [x + 10, G - 46], [x + 10, G]], '#fffdf5', {seed: 1100, sharp: 1}); blob(g, [[x - 7, G - 50], [x, G - 50 - 22 * fl], [x + 7, G - 50]], '#ffb347', {seed: 1101}); break; }
        case 'moonlight': { const x = W * 0.15, y = H * 0.16, rr = m * 0.05, pts = []; for (let i = 0; i <= 12; i++) { const a = -Math.PI / 2 - i / 12 * Math.PI; pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); } for (let i = 0; i <= 12; i++) { const a = Math.PI / 2 + i / 12 * Math.PI; pts.push([x + rr * 0.45 + Math.cos(a) * rr * 0.85, y + Math.sin(a) * rr * 0.9]); } blob(g, pts, '#fff3b0', {seed: 1110}); break; }
        case 'neon': { g.save(); g.shadowColor = '#ff3df2'; g.shadowBlur = M ? 0 : 14; const x = W * 0.16, y = H * 0.18, s = m * 0.04; line(g, Array.from({length: 25}, (_, i) => { const a = i / 24 * TAU; return [x + 16 * Math.pow(Math.sin(a), 3) * s / 16, y - (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * s / 16]; }), {lw: 3.5, ink: '#ff5ff5', seed: 1120}); g.restore(); break; }
        case 'sunbeams': for (let k = 0; k < 5; k++) { const a = 0.35 + k * 0.13; line(g, [[0, 0], [Math.cos(a) * W * 0.5, Math.sin(a) * W * 0.5]], {lw: 2.4, ink: 'rgba(242,177,58,0.6)', seed: 1130 + k}); } break;
        case 'firelight': { const x = W * 0.12; line(g, [[x - 26, G], [x + 26, G - 12]], {lw: 6, ink: '#8a5a33', seed: 1140}); line(g, [[x - 26, G - 12], [x + 26, G]], {lw: 6, ink: '#8a5a33', seed: 1141}); const fl = 1 + 0.2 * Math.sin(t * 9) + 0.1 * Math.sin(t * 15); blob(g, [[x - 20, G - 8], [x - 14, G - 34 * fl], [x - 4, G - 24], [x, G - 52 * fl], [x + 8, G - 26], [x + 16, G - 38 * fl], [x + 20, G - 8]], '#ff7b22', {seed: 1142}); break; }
        case 'sunrise': { const x = W * 0.86, rr = m * 0.08; blob(g, Array.from({length: 13}, (_, i) => { const a = Math.PI + i / 12 * Math.PI; return [x + Math.cos(a) * rr, G + Math.sin(a) * rr]; }), '#ffc46b', {seed: 1150}); for (let i = 0; i < 7; i++) { const a = Math.PI + (i + 0.5) / 7 * Math.PI; line(g, [[x + Math.cos(a) * rr * 1.25, G + Math.sin(a) * rr * 1.25], [x + Math.cos(a) * rr * 1.6, G + Math.sin(a) * rr * 1.6]], {lw: 2.4, ink: '#f08a3c', seed: 1151 + i}); } break; }
      }
    }
    g.globalAlpha = (L.land ? 0.35 + 0.65 * fadeIn(L.land, t) : 1) * (M ? 0.75 : 1);
    const land = L.land && L.land.name, gl = (pts, o = {}) => line(g, pts, Object.assign({lw: 2.4, seed: 1200}, o));
    const flat = () => gl(Array.from({length: 24}, (_, i) => [i / 23 * W, G + 2 + Math.sin(i * 2.3) * 1.5]));
    switch (land) {
      case 'ocean': case 'iceberg': gl(Array.from({length: 60}, (_, i) => [i / 59 * W, G + 2 + Math.sin(i * 0.9 + t * 1.5) * 4]), {ink: '#4d8fd1'}); for (let k = 0; k < 6; k++) { const x = (k * 0.17 + 0.05) * W, y = G + 24 + (k % 2) * 18; gl([[x, y], [x + 8, y - 5], [x + 16, y]], {ink: '#7fb0e0', seed: 1210 + k}); } if (land === 'iceberg') blob(g, [[W * 0.78, G + 2], [W * 0.8, G - m * 0.12], [W * 0.84, G - m * 0.18], [W * 0.88, G - m * 0.08], [W * 0.9, G + 2]], '#e3f2fb', {seed: 1220, sharp: 1}); break;
      case 'dunes': gl(Array.from({length: 40}, (_, i) => [i / 39 * W, G + 2 - Math.pow(Math.sin(i / 39 * Math.PI * 3), 2) * 8]), {ink: '#c9a35a'}); for (let k = 0; k < 4; k++) gl([[W * (0.2 + k * 0.2), G - m * 0.25 + k * 8], [W * (0.27 + k * 0.2), G - m * 0.32 + k * 8], [W * (0.34 + k * 0.2), G - m * 0.25 + k * 8]], {ink: '#dbc08a', seed: 1230 + k}); break;
      case 'mountains': gl([[0, G - m * 0.12], [W * 0.12, G - m * 0.3], [W * 0.22, G - m * 0.15], [W * 0.35, G - m * 0.4], [W * 0.5, G - m * 0.18], [W * 0.62, G - m * 0.32], [W * 0.78, G - m * 0.1], [W, G - m * 0.2]], {ink: '#8a8f99', sharp: 1}); flat(); break;
      case 'glacier': gl(Array.from({length: 14}, (_, i) => [i / 13 * W, G + 2 - (i % 2) * 8]), {ink: '#6fa8d6', sharp: 1}); for (let k = 0; k < 3; k++) { const x = W * (0.15 + k * 0.33), s = m * 0.04; blob(g, [[x, G], [x + s * 0.2, G - s], [x + s * 1.1, G - s * 1.1], [x + s * 1.3, G]], '#e3f2fb', {seed: 1240 + k, sharp: 1}); } break;
      case 'volcano': { const x = W * 0.25, s = m * 0.22; blob(g, [[x - s * 1.3, G], [x - s * 0.25, G - s], [x + s * 0.25, G - s], [x + s * 1.3, G]], '#d7c4b4', {seed: 1250, sharp: 1}); for (let i = 0; i < 3; i++) { const q = (t * 0.2 + i / 3) % 1; blob(g, circ(x + Math.sin(q * 4 + i) * 10, G - s - 12 - q * m * 0.25, 8 + q * 22, 10), `rgba(210,210,215,${0.8 * (1 - q)})`, {seed: 1251 + i, ink: `rgba(38,40,45,${0.4 * (1 - q)})`, lw: 1.6}); } flat(); break; }
      case 'canyon': gl([[0, G - m * 0.25], [W * 0.2, G - m * 0.25], [W * 0.22, G - m * 0.15], [W * 0.4, G - m * 0.15], [W * 0.42, G - m * 0.05], [W * 0.6, G - m * 0.05], [W * 0.62, G - m * 0.2], [W * 0.85, G - m * 0.2], [W * 0.87, G - m * 0.3], [W, G - m * 0.3]], {ink: '#c46b4c', sharp: 1}); flat(); break;
      case 'waterfall': { const x = W * 0.1, top = G - m * 0.35; gl([[0, top], [x, top], [x + 4, G]], {ink: '#8a8f99', sharp: 1}); for (let k = 0; k < 8; k++) { const y = top + ((t * 120 + k * 37) % (G - top)); gl([[x + 6 + (k % 3) * 6, y], [x + 6 + (k % 3) * 6, y + 14]], {ink: '#4dabf7', seed: 1260 + k}); } gl(Array.from({length: 10}, (_, i) => [x + i * 12, G + 2 + Math.sin(i + t * 3) * 2]), {ink: '#4d8fd1'}); flat(); break; }
      case 'meadow': flat(); for (let i = 0; i < 30; i++) { const x = (i / 30 + h1(i) * 0.02) * W, h = 8 + h1(i * 3) * 10; gl([[x, G + 2], [x + Math.sin(t * 2 + i) * 2, G - h]], {ink: '#3f9142', seed: 1270 + i, lw: 1.8}); } for (let k = 0; k < 2; k++) { const x = W * (0.3 + k * 0.45); gl([[x, G], [x, G - 26]], {ink: '#3f9142', seed: 1300 + k}); blob(g, circ(x, G - 30, 7, 10), k ? '#ff8fab' : '#ffe066', {seed: 1302 + k}); } break;
      default: flat();
    }
    g.restore(); P = save;
  }
  // its name, written in the corner like a label on a specimen jar
  function card(g, W, H, a) {
    const m = Math.min(W, H), n = name(), x = W - 28, s1 = clamp(Math.min(m * 0.085, (H - G) * 0.5), 26, 72);
    const y = G + (H - G) / 2;   // just its name, on the strip of page under the ground line
    if (M) {   // lower case, light and spaced out, with one dot of its colour
      const s = clamp(Math.min(m * 0.045, (H - G) * 0.3), 16, 38), nm = n.name.toLowerCase();
      g.save(); g.globalAlpha = a;
      g.font = '300 ' + s + 'px ' + FONT_M; g.textAlign = 'right'; g.textBaseline = 'middle'; g.fillStyle = INK;
      if ('letterSpacing' in g) g.letterSpacing = (s * 0.14).toFixed(1) + 'px';
      g.fillText(nm, x, y); const w = g.measureText(nm).width;
      if ('letterSpacing' in g) g.letterSpacing = '0px';
      g.fillStyle = ACC; g.beginPath(); g.arc(x - w - s * 0.8, y + s * 0.04, s * 0.2, 0, TAU); g.fill();
      g.restore(); return;
    }
    g.save(); g.globalAlpha = a;
    text(g, n.name, x, y, s1, {bold: 1, align: 'right'});
    g.font = '700 ' + s1 + 'px ' + FONT; const w = g.measureText(n.name).width, save = P; P = 1;
    line(g, Array.from({length: 12}, (_, i) => [x - w + i / 11 * w, y + s1 * 0.45 + Math.sin(i * 1.4) * 2.5]), {lw: 2.4, ink: '#e4572e', seed: 1400});
    P = save;
    g.restore();
  }
  let finishA = 0;
  function draw(g, W, H, t, finish = 0) {
    const dt = lastT === null ? 0 : clamp(t - lastT, 0, 0.05); lastT = t; now = t;
    bf = Math.floor(t * 7); Wc = W; Hc = H; G = H * 0.74; finishA = finish;   // below the ground: room for its name
    // as big as the page allows: wide bodies and narrow windows shrink it, nothing else does
    const T0 = traits(), B0 = T0.body || {rx: 0.7, ry: 0.9};
    if (M) setAccent(T0);
    R = Math.min(Math.min(W, H) * 0.2, W * 0.62 / (B0.rx * 2 + 1.3), G * 0.86 / (B0.ry * 2 + legHFor(T0) + 1.3)); P = 1 / R;
    paper(g, W, H); scene(g, W, H, t);
    if (finish > 0 && S.layers.land) card(g, W, H, finish);   // under the creature: it can walk in front of its own label
    step(dt, t, W, H);
    drawCreature(g, W, H, t);
    shells(g, t);
    speech(g, W, H, t);
  }
  // ---------- the rounds with no photographs: each option fills its quarter of the screen ----------
  function drawChoice(g, key, nm, x, y, w, h, t) {
    const save = P, m = Math.min(w, h), s = m * 0.3;
    bf = Math.floor(t * 7);
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    const col = COLOUR[nm];
    g.fillStyle = key === 'colour' && col ? col.fill : M ? PAPER_M : PAPER; g.fillRect(x, y, w, h);
    if (M && key !== 'colour') dotGrid(g, x, y, w, h);
    else if (key !== 'colour') { g.strokeStyle = 'rgba(90,130,200,0.13)'; g.lineWidth = 1; g.beginPath(); for (let yy = y + 30; yy < y + h; yy += 30) { g.moveTo(x, yy + 0.5); g.lineTo(x + w, yy + 0.5); } g.stroke(); }
    g.translate(x + w / 2, y + h / 2); g.scale(s, s); P = (m / 340) / s;
    const picked = S.layers.colour && COLOUR[S.layers.colour.name], fill = picked ? picked.fill : '#e6dfcf';
    const dot = (cx, cy, r, seed) => blob(g, circ(cx, cy, r, 14), INK, {lw: 0, seed});
    if (key === 'colour' && col) {   // just the colour, laid down like a marker (flat, in the minimal look)
      if (!M) for (let k = 0; k < 9; k++) line(g, [[-2.6 + k * 0.6, 2], [-1.6 + k * 0.6, -2]], {lw: 26, ink: col.shade + '22', seed: 2000 + k, amp: 3});
    } else if (key === 'shape') {
      const B = shapeBody({rx: 1, ry: 1}, SHAPE[nm]);
      blob(g, bodyPts(B, {skin: {}}, t), fill, {seed: 2010, lw: 3.6, sharp: !!B.spiky});
    } else if (key === 'eyes') {
      if (nm === 'one') dot(0, 0, 0.55, 2020);
      else if (nm === 'three') [[-0.6, 0.25], [0, -0.45], [0.6, 0.25]].forEach(([a, b], k) => dot(a, b, 0.27, 2021 + k));
      else if (nm === 'stalks') [-0.4, 0.45].forEach((a, k) => { line(g, [[a, 1.1], [a - 0.15, 0.3], [a + 0.05, -0.45]], {lw: 5, seed: 2035 + k}); dot(a + 0.05, -0.55, 0.24, 2037 + k); });
      else if (nm === 'googly') { blob(g, circ(-0.35, -0.05, 0.6, 18), null, {lw: 6, seed: 2040}); dot(-0.3 + Math.sin(t * 3) * 0.15, 0.25, 0.2, 2041); blob(g, circ(0.62, 0.2, 0.3, 14), null, {lw: 6, seed: 2042}); dot(0.62 + Math.cos(t * 4) * 0.08, 0.34, 0.1, 2043); }
    } else if (key === 'line') {
      const o = {lw: M ? 6 : 10, seed: 2050};
      if (nm === 'noodle') line(g, Array.from({length: 40}, (_, i) => { const u = -1.5 + i / 39 * 3; return [u, Math.sin(u * 4 + t) * 0.38]; }), o);
      else if (nm === 'zigzag') line(g, Array.from({length: 9}, (_, i) => [-1.5 + i / 8 * 3, i % 2 ? -0.42 : 0.42]), Object.assign(o, {sharp: 1}));
      else if (nm === 'straight') line(g, [[-1.4, 0.6], [1.4, -0.6]], o);
      else if (nm === 'spring') line(g, Array.from({length: 130}, (_, i) => { const u = i / 129, a = u * TAU * 6; return [-1.4 + u * 2.8 + Math.cos(a) * 0.2, Math.sin(a) * 0.42]; }), {lw: 7, seed: 2060, amp: 0.6});
    }
    g.restore(); P = save;
  }
  return {hatch, draw, drawChoice, words: () => ({title: name().name, lines: []}), setTempo: v => { S.tempo = v; },
    grow: k => { S.grow = k; }, hatched: () => S.hatched, has: k => !!S.layers[k], name,
    // a note played on the last screen: it gives a little squash and stretch, as if it heard it
    pulse: v => { if (S.c && S.hatched) S.c.sqv += 3 + 5 * v; },
    debug: () => ({c: Object.assign({}, S.c), R, G, now, act: S.act && S.act.kind,
      layers: Object.fromEntries(Object.entries(S.layers).map(([k, v]) => [k, v.name])), T: traits()})};
}
return {create, fromProfile, hsl, MIND, CHOICES, LIFE, THING, MOOD, SKIN, BODY, COLOUR, SHAPE, EYES, LINE};
})();
