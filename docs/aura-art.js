// Drawn, aura version: the way you looked becomes a living field of coloured light instead of a creature.
// Nothing is picked. design(profile) turns what the eyes stayed with into one piece: the feeling of those pictures
// (calm, charged, glowing, flowing, clustered, geometric) decides which kinds of motion it is made of (six families
// that blend), how fast and wild it is, how crisp, and whether it folds into a mirror or kaleidoscope; their own
// main colours become its palette. How the eyes moved only nudges it. Every measure feeds several of these at
// once, so no single look decides any one thing, but the feeling of what you looked at carries through.
// While the rounds run it is a small pale glow that grows a little each time; at the end it blooms into
// its colours and then just keeps moving on the page by itself. Nothing on the last screen answers the eyes, but
// it does listen: played on the keys, it moves with the sound itself (how loud, how low or high, which notes).
// Drawn with one WebGL fragment shader into a small offscreen canvas, then scaled up onto the page.
window.AuraArt = (() => {
const TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const sm = t => t * t * (3 - 2 * t);
const FONT = 'Manrope, system-ui, sans-serif';

// ---------- the six families of motion ----------
//   orb: lobes of colour swirling inside a glowing sphere      ribbons: glowing waves that swell and taper
//   rim: light pooling round the edges of the screen           veil: aurora-like curtains of warped colour
//   gather: soft blobs drifting, merging and parting           echo: rings rippling outwards
// Which leads comes from the feeling of the pictures the eyes stayed with (the moods, each as a leaning away from
// 0.5): glowing things make an orb, flowing and charged things make ribbons, calm wide things make a rim of light,
// calm flowing things make a veil, clustered things gather, geometric things echo. The next ones mix in.
const FORM_MOODS = {
  orb:     {Gl: 1.0, Cm: 0.25, Ge: 0.2},
  ribbons: {Fl: 0.8, Ch: 0.5, Cm: -0.2},
  rim:     {Cm: 0.7, Gl: 0.3, Cl: -0.3, Ed: 0.3},
  veil:    {Fl: 0.7, Cm: 0.5, Pl: 0.2},
  gather:  {Cl: 1.0, Al: 0.2, Ch: 0.2},
  echo:    {Ge: 0.9, Cm: 0.2, Ag: 0.2},
  // added with links v=2: facets (cells of light, like glass or crystal), streaks (light dragged into long lines,
  // like a city at night), haze (clouds of coloured dust with stars in them)
  facets:  {Ge: 0.7, Cl: 0.55, Mk: 0.3, Fl: -0.35},
  streaks: {Ch: 0.7, Bu: 0.5, Gl: 0.3, Fl: 0.2, Cm: -0.3},
  haze:    {Gl: 0.6, Cl: 0.5, Cm: 0.4, L: -0.4}
};
const FORM_KEYS = Object.keys(FORM_MOODS), V1_KEYS = FORM_KEYS.slice(0, 6);
// (links v=4) what the pictures were of also leans the choice: close-ups (Zm low) toward an orb, vast views toward
// veils and haze, moving things toward ribbons and streaks, night toward rims, streaks and haze, living things
// toward a gathering swarm and away from hard facets
const FORM_V4 = {
  orb: {Zm: -0.3}, ribbons: {Mo: 0.35, Lv: 0.2}, rim: {Nt: 0.3}, veil: {Zm: 0.3, Mo: -0.2}, gather: {Lv: 0.45},
  echo: {Mo: -0.2}, facets: {Lv: -0.35}, streaks: {Mo: 0.5, Nt: 0.3}, haze: {Zm: 0.4, Nt: 0.3}
};
const NOUN = {orb: ['bloom', 'pearl', 'lantern'], ribbons: ['tide', 'chorus', 'current'], rim: ['halo', 'threshold', 'rim'],
  veil: ['veil', 'weather', 'drift'], gather: ['gathering', 'swarm', 'flock'], echo: ['echo', 'ripple', 'pulse'],
  facets: ['mosaic', 'lattice', 'facet'], streaks: ['rush', 'trail', 'streak'], haze: ['haze', 'nebula', 'dust']};
const HUE_NAMES = [[0, 'crimson'], [18, 'ember'], [34, 'amber'], [50, 'honey'], [68, 'citron'], [95, 'moss'], [130, 'jade'], [160, 'sea glass'],
  [182, 'teal'], [200, 'glacier'], [222, 'cobalt'], [245, 'indigo'], [268, 'violet'], [292, 'orchid'], [318, 'magenta'], [340, 'rose'], [360, 'crimson']];
const hueName = h => { h = ((h % 360) + 360) % 360; let best = HUE_NAMES[0]; for (const e of HUE_NAMES) if (Math.abs(e[0] - h) < Math.abs(best[0] - h)) best = e; return best[1]; };

function hslRgb(h, s, l) {
  h = ((h % 360) + 360) % 360;
  const k = n => (n + h / 30) % 12, q = s * Math.min(l, 1 - l);
  return [0, 8, 4].map(n => l - q * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1)));
}
// pull a hue a little toward warm orange or cool blue
const lean = (h, w) => { const tgt = w > 0 ? 30 : 215, d = ((tgt - h + 540) % 360) - 180; return h + d * Math.abs(w) * 0.35; };

// ---------- how a way of looking becomes a piece ----------
// profile: every value 0..1 with 0.5 as no leaning (see the page): L Sa Wm Bu Ve, Al Pl Mk Ab, the moods
// Cm Ch Gl Fl Cl Ge, the eye habits Rs Ed Qk Ag, and palette: the main colours of the pictures looked at most.
// The pictures decide what it is; the eye habits only nudge how it moves (a little faster, wider, crisper).
// ver: the link version it is made for. Version 1 links keep the first six motions and the narrower colours, so
// a link made before the change still opens as the same piece.
// Version 3 links also read Fx (lingering on one picture rather than roaming) and Rt (coming back to pictures).
function design(p, rand = Math.random, ver = 4) {
  const v = k => p[k] === undefined ? 0.5 : p[k], c = k => v(k) - 0.5, c01 = x => clamp(x, 0, 1);
  // which motions
  const score = (ver >= 2 ? FORM_KEYS : V1_KEYS).map(f => [f, Object.entries(FORM_MOODS[f]).reduce((s, [k, wt]) => s + wt * c(k), 0) + rand() * 0.03
    + (ver >= 4 ? Object.entries(FORM_V4[f]).reduce((s, [k, wt]) => s + wt * c(k), 0) : 0)]).sort((a, b) => b[1] - a[1]);
  const w = {}; FORM_KEYS.forEach(f => { w[f] = 0; });
  w[score[0][0]] = 1;
  w[score[1][0]] = clamp(0.75 - (score[0][1] - score[1][1]) * 4, 0.1, 0.7);
  w[score[2][0]] = clamp(0.4 - (score[0][1] - score[2][1]) * 4, 0, 0.3);
  if (ver >= 3) {
    // eyes that stayed on one picture of the four make one clear motion; eyes that roamed over all four blend in more
    // of the others (a fourth as well); eyes that kept coming back add a ripple of light that comes back too
    const roam = 1 - v('Fx');
    w[score[1][0]] = clamp(w[score[1][0]] * (0.35 + 1.1 * roam) + 0.15 * roam, 0.05, 0.85);
    w[score[2][0]] = clamp(w[score[2][0]] * (0.3 + 1.2 * roam) + 0.25 * Math.max(0, roam - 0.5), 0, 0.6);
    w[score[3][0]] = clamp((roam - 0.6) * 0.8, 0, 0.3);
    if (score[0][0] !== 'echo') w.echo = Math.max(w.echo, clamp((v('Rt') - 0.55) * 1.2, 0, 0.45));
  }
  // colour: the pictures' own colours, shared out over four slots by how much they were looked at; a lone colour
  // gets lighter and darker shades of itself rather than an invented partner
  const pal = (p.palette || []).filter(q => q && isFinite(q.h)).slice(0, 4), satK = lerp(0.8, 1.08, v('Sa'));
  let cols, names;
  if (pal.length) {
    const tot = pal.reduce((s, q) => s + q.w, 0), want = pal.map(q => q.w / tot * 4), n = want.map(Math.floor);
    while (n.reduce((s, x) => s + x, 0) < 4) { let bi = 0, bf = -1; want.forEach((x, i) => { const fr = x - n[i]; if (fr > bf) { bf = fr; bi = i; } }); n[bi]++; want[bi] = n[bi]; }
    const order = [], left = n.slice(); while (order.length < 4) for (let i = 0; i < left.length && order.length < 4; i++) if (left[i] > 0) { order.push(i); left[i]--; }
    cols = order.map((ci, k) => {
      const q = pal[ci], rep = order.slice(0, k).filter(x => x === ci).length;
      // version 2 keeps more of each colour's own lightness, so pastels stay pale and deep colours stay deep
      const s = clamp(q.s * 1.15 + 0.08, 0.12, 0.97) * satK, l = (ver >= 2 ? clamp(q.l, 0.32, 0.76) : clamp(q.l, 0.42, 0.66)) + (rep ? (rep % 2 ? 0.09 : -0.08) : 0);
      return hslRgb(q.h + (rep ? (rep % 2 ? 9 : -9) : 0), clamp(s, 0, 1), clamp(l, 0.06, 0.9));
    });
    const shade = q => ver < 2 ? '' : q.l > 0.7 ? 'pale ' : q.l < 0.3 ? 'deep ' : '';
    names = [pal[0], pal[1]].filter(Boolean).map(q => q.s < 0.14 ? 'silver' : shade(q) + hueName(q.h));
  } else {   // nothing colourful held the eyes: pale, nearly colourless light
    const h0 = lean(p.hue === null || p.hue === undefined ? 215 : p.hue, c('Wm') * 2);
    cols = [0, 1, 2, 3].map(i => hslRgb(h0 + i * 12, 0.12 + 0.04 * i, 0.6 + 0.04 * (i % 2)));
    names = ['silver'];
  }
  const h0 = pal.length ? pal[0].h : 215;
  // the ground: deep and dark mostly; light, calm leanings (fog, clouds, ice) get a pale ground instead
  const light = v('L') > 0.72 || (v('Cm') > 0.68 && v('L') > 0.6) || (ver >= 4 && v('Nt') < 0.3 && v('L') > 0.58) ? 1 : 0;
  const bg = light ? hslRgb(h0 + 20, 0.22, 0.93) : hslRgb(h0 + (v('Wm') > 0.5 ? -25 : 25), 0.45, 0.025 + 0.05 * v('L'));
  // geometric things fold it into a mirror, and more strongly into a kaleidoscope
  const fold = c('Ge') * 1.2 + (rand() - 0.5) * 0.06;
  const sym = fold > 0.16 ? 3 + Math.round(clamp((v('Ge') - 0.62) * 18, 0, 3)) : fold > 0.08 ? 1 : 0;
  const lead = score[0][0];
  const P = {
    w, cols, bg, light, sym, lead,
    // charged pictures make it fast and wild, calm ones slow and smooth; quick, restless eyes add a little
    speed: lerp(0.22, 1.45, c01(0.5 + c('Ch') * 0.9 - c('Cm') * 0.7 + c('Qk') * 0.25 + c('Rs') * 0.2)),
    turb: lerp(0.06, 1, c01(0.5 + c('Ch') * 0.9 - c('Cm') * 0.5 + c('Bu') * 0.6 + c('Rs') * 0.2)),
    count: Math.round(lerp(2, 7, c01(0.5 + c('Cl') * 1.2 + c('Bu') * 0.5 + c('Rs') * 0.2))),
    angle: v('Ve') * Math.PI / 2 + (rand() - 0.5) * 0.5,
    scale: lerp(0.72, 1.28, c01(0.5 + c('Ed') * 0.5 + c('Cm') * 0.5 - c('Cl') * 0.2)),
    sharp: lerp(0.12, 1, c01(0.5 + c('Ch') * 0.6 + c('Ge') * 0.7 - c('Fl') * 0.4 - c('Cm') * 0.3 + c('Ag') * 0.3 + (ver >= 3 ? c('Fx') * 0.5 : 0))),
    seed: rand() * 100
  };
  if (ver >= 4) {
    // close-ups come up close and fill the screen, vast views stay small and far; moving things move faster and
    // wilder; living things soften
    P.scale = clamp(P.scale - c('Zm') * 0.45, 0.6, 1.4);
    P.speed = clamp(P.speed * (1 + c('Mo') * 0.9), 0.18, 1.7);
    P.turb = clamp(P.turb + c('Mo') * 0.4, 0.04, 1);
    P.sharp = clamp(P.sharp - c('Lv') * 0.4, 0.1, 1);
  }
  const pace = P.speed < 0.55 ? 'a slow' : P.speed > 1 ? (P.turb > 0.6 ? 'a restless' : 'a quick') : P.turb > 0.65 ? 'a wild' : 'a quiet';
  const noun = NOUN[lead][(rand() * 3) | 0];
  P.title = pace + ' ' + noun + ' of ' + names[0] + (names[1] && names[1] !== names[0] ? ' and ' + names[1] : '');
  return P;
}
// before it blooms: a pale, quiet glow with no leanings at all
const SEED = {w: {orb: 1, ribbons: 0, rim: 0, veil: 0, gather: 0, echo: 0, facets: 0, streaks: 0, haze: 0},cols: [[0.86, 0.88, 0.92], [0.7, 0.74, 0.82], [0.95, 0.93, 0.9], [0.78, 0.8, 0.86]],
  bg: null, light: 0, sym: 0, speed: 0.4, turb: 0.3, count: 3, angle: 0, scale: 0.85, sharp: 0.3, seed: 3, title: ''};

// ---------- the shader ----------
const VS = 'attribute vec2 a; varying vec2 vUv; void main(){ vUv = a * .5 + .5; gl_Position = vec4(a, 0., 1.); }';
const FS = `
precision highp float;
varying vec2 vUv;
uniform vec2 uRes; uniform float uT, uK, uSeed;
uniform vec3 uWa, uWb, uWc;
uniform vec3 uC0, uC1, uC2, uC3, uBg;
uniform float uSpeed, uTurb, uCount, uAngle, uScale, uSharp, uSym, uLight;
uniform float uTwist, uShift; uniform vec2 uRing;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), u.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), u.x), u.y); }
float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + vec2(1.7, 9.2); a *= .5; } return v; }
vec3 pal(float x){ x = fract(x + uShift) * 4.;
  vec3 c = mix(uC0, uC1, smoothstep(0., 1., x)); c = mix(c, uC2, smoothstep(1., 2., x));
  c = mix(c, uC3, smoothstep(2., 3., x)); return mix(c, uC0, smoothstep(3., 4., x)); }
mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

vec3 orb(vec2 p, float t, float k){
  float R = .52 * uScale * (.3 + .7 * k), r = length(p);
  float w = fbm(p * 2.4 / uScale + vec2(t * .3, -t * .2));
  vec3 c = vec3(0.);
  for (int i = 0; i < 7; i++) { if (float(i) >= uCount) break; float fi = float(i);
    float a = t * (.45 + .17 * fi) + fi * 2.4 + uSeed;
    vec2 o = vec2(cos(a), sin(a * 1.3 + fi)) * R * (.35 + .1 * sin(t * .7 + fi));
    vec2 d = p - o + (w - .5) * .25 * uTurb * R;
    c += pal(fi / uCount + t * .03) * exp(-dot(d, d) / (R * R * .16)); }
  float edge = r + (w - .5) * .14 * uTurb * R;
  float disc = 1. - smoothstep(R * (.55 + .4 * uSharp), R, edge);
  float rim = exp(-abs(edge - R) / (R * (.03 + .12 * (1. - uSharp))));
  return c * disc * .95 + pal(atan(p.y, p.x) / 6.2831853 + t * .05) * rim * .55 + pal(.5) * exp(-r * r / (R * R * 5.)) * .14 * k;
}
vec3 ribbons(vec2 p, float t, float k){
  p = rot(uAngle) * p;
  vec3 c = vec3(0.);
  float env = exp(-p.x * p.x * .55 / (uScale * uScale));
  for (int i = 0; i < 7; i++) { if (float(i) >= uCount) break; float fi = float(i);
    float f = 1.5 + fi * .55 + uTurb * 1.4, ph = fi * 1.7 + uSeed;
    float amp = (.22 + .3 * fract(fi * .618 + uSeed * .1)) * uScale * k * env * (.55 + .45 * sin(t * .5 + fi * 1.3));
    float y = amp * sin(p.x * f + t * (1. + fi * .27) + ph) + uTurb * .18 * k * (fbm(vec2(p.x * 1.4 + fi * 3., t * .35)) - .5);
    float d = abs(p.y - y), th = .004 + .03 * (1. - uSharp);
    float ln = th / (d + th);
    float fill = step(0., p.y * y) * step(abs(p.y), abs(y)) * (.08 + .3 * abs(p.y) / max(abs(y), 1e-3));
    c += pal(fi / uCount + .1 * sin(t * .2)) * (ln * .55 + fill) * env;
  }
  return c;
}
vec3 rim(vec2 p, float t, float k){
  vec2 a = vec2(uRes.x / uRes.y, 1.);
  vec2 e = max(a - abs(p), 0.);
  float d = -log(exp(-e.x * 7.) + exp(-e.y * 7.)) / 7.;   // a soft corner, not a mitred frame
  d = max(d, 0.);
  float ang = atan(p.y, p.x) / 6.2831853;
  vec2 dir = normalize(p + 1e-4);   // noise read round a circle, so it has no seam where the angle wraps
  float wob = fbm(dir * 2.2 + vec2(t * .3, t * .25));
  float w = (.04 + .26 * uScale * wob * (.45 + uTurb)) * (.25 + .75 * k);
  vec3 col = pal(ang + t * .06 + wob * .35);
  return col * (exp(-d / w) * 1.2 + exp(-d / (w * .22)) * .5 * uSharp);
}
vec3 veil(vec2 p, float t, float k){
  p = rot(uAngle - 1.5707963) * p;
  vec2 s = p * (1.1 / uScale);
  vec2 w = vec2(fbm(s + vec2(0., t * .15)), fbm(s + vec2(5.2, 1.3) - t * .12));
  float v = fbm(s * vec2(1., .35) + w * (1.1 + 1.9 * uTurb) + vec2(t * .05, 0.));
  float band = smoothstep(.36, .78 - .16 * uSharp, v);
  float fall = exp(-pow(max(0., abs(p.y - .15 * sin(p.x * 1.3 + t * .3)) - .12 * uScale), 2.) * 1.6 / (uScale * uScale));
  return pal(v * 1.3 + w.x * .6 + t * .02) * band * fall * (.3 + .7 * k) * 1.4;
}
vec3 gather(vec2 p, float t, float k){
  float F = 0.; vec3 cw = vec3(0.);
  for (int i = 0; i < 8; i++) { if (float(i) >= uCount + 1.) break; float fi = float(i);
    vec2 o = vec2(sin(t * (.3 + .11 * fi) + fi * 1.9 + uSeed) * .95, cos(t * (.23 + .07 * fi) + fi * 2.7) * .6) * uScale * (.4 + .6 * k);
    float r = (.15 + .09 * fract(fi * .73 + uSeed)) * uScale * (.45 + .55 * k);
    float f = r * r / (dot(p - o, p - o) + 1e-4); F += f; cw += pal(fi / (uCount + 1.)) * f; }
  vec3 col = cw / max(F, 1e-4);
  float edge = .04 + .45 * (1. - uSharp);
  return col * (smoothstep(1. - edge, 1. + edge, F) * .9 + clamp(F * .3, 0., 1.) * .35);
}
vec3 echo(vec2 p, float t, float k){
  vec3 c = vec3(0.); float r = length(p), a = atan(p.y, p.x);
  for (int i = 0; i < 7; i++) { if (float(i) >= uCount) break; float fi = float(i);
    float u = fract(t * .11 + fi / uCount);
    float R = u * 1.45 * uScale * (.35 + .65 * k) + .04;
    float wob = (fbm(normalize(p + 1e-4) * 1.3 + vec2(fi * 4., t * .3)) - .5) * .2 * uTurb;
    float d = abs(r - R - wob), th = .005 + .035 * (1. - uSharp);
    c += pal(fi / uCount + u * .3) * (th / (d + th)) * sin(u * 3.14159) * .7;
  }
  return c + pal(t * .05) * exp(-r * r * 16. / uScale) * .45 * k;
}
vec3 facets(vec2 p, float t, float k){
  vec2 s = p * (2. + uCount * .3) / uScale;
  s += (vec2(fbm(s * .5 + t * .05), fbm(s * .5 + 7.3 - t * .05)) - .5) * 1.4 * uTurb;
  vec2 i = floor(s), f = fract(s), id = vec2(0.);
  float d1 = 9., d2 = 9.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y));
    vec2 o = vec2(hash(i + g + uSeed), hash(i + g + uSeed + 17.)); o = .5 + .42 * sin(t * .35 + 6.2831853 * o);
    float d = length(g + o - f); if (d < d1) { d2 = d1; d1 = d; id = i + g; } else if (d < d2) d2 = d; }
  float line = 1. - smoothstep(0., .03 + .14 * (1. - uSharp), d2 - d1);
  float cell = hash(id + uSeed * .37);
  float glow = .2 + .8 * smoothstep(.15, 1., .5 + .5 * sin(t * .55 + cell * 6.2831853));
  float fall = exp(-dot(p, p) * .8 / (uScale * uScale * (.2 + .8 * k)));
  return (pal(cell + t * .02) * glow * .6 * (1. - line * .7) + pal(cell + .5) * line * .85) * fall * (.3 + .7 * k);
}
vec3 streaks(vec2 p, float t, float k){
  p = rot(uAngle) * p;
  vec3 c = vec3(0.);
  for (int i = 0; i < 5; i++) { float fi = float(i);
    vec2 q = vec2(p.x * (.5 + .1 * fi) - t * (.9 + fi * .35), p.y * (7. + fi * 3.) + fi * 7.3 + uSeed);
    q.y += (fbm(p * 1.3 + vec2(fi * 2., t * .15)) - .5) * uTurb * 7.;
    float n = noise(q) * .65 + noise(q * vec2(2.3, 1.)) * .35;
    c += pal(fi / 5. + p.x * .12 + t * .03) * pow(smoothstep(.5, 1., n), 1.5 + 3. * uSharp) * 1.6;
  }
  return c * exp(-p.y * p.y * 1.3 / (uScale * uScale)) * (.3 + .7 * k);
}
vec3 haze(vec2 p, float t, float k){
  vec2 s = p * (1.3 / uScale);
  vec2 w = vec2(fbm(s * 1.2 + vec2(t * .04, 0.)), fbm(s * 1.2 + vec2(3.1, -t * .05)));
  float d = fbm(s * 1.8 + w * 2. * (.6 + uTurb));
  float dens = smoothstep(.32, .88, d) * exp(-dot(p, p) * .45 / (uScale * uScale * (.3 + .7 * k)));
  vec2 g = floor(p * 70.);
  float st = step(.986, hash(g + uSeed)) * (.45 + .55 * sin(t * 1.7 + hash(g + 3.) * 30.));
  return pal(d * 1.4 + w.y * .5 + t * .01) * dens * 1.35 * (.3 + .7 * k) + vec3(st) * smoothstep(-.05, .25, dens) * .7 * k;
}
void main(){
  vec2 p = (vUv - .5) * vec2(uRes.x / uRes.y, 1.) * 2.;
  float t = uT * uSpeed, k = uK;
  float r0 = length(p);
  // between rounds it twists in on itself as it takes in what was looked at, then unwinds
  if (abs(uTwist) > .001) p = rot(uTwist * exp(-r0 * r0 * 1.6)) * p;
  vec2 q = p;
  if (uSym > 2.5) { float n = floor(uSym + .5), s = 6.2831853 / n, a = atan(q.y, q.x), r = length(q);
    a = abs(mod(a + s * .5, s) - s * .5); q = r * vec2(cos(a), sin(a)); }
  else if (uSym > .5) q.x = abs(q.x);
  vec3 E = vec3(0.);
  if (uWa.x > .01) E += uWa.x * orb(q, t, k);
  if (uWa.y > .01) E += uWa.y * ribbons(q, t, k);
  if (uWa.z > .01) E += uWa.z * rim(p, t, k);
  if (uWb.x > .01) E += uWb.x * veil(q, t, k);
  if (uWb.y > .01) E += uWb.y * gather(q, t, k);
  if (uWb.z > .01) E += uWb.z * echo(q, t, k);
  if (uWc.x > .01) E += uWc.x * facets(q, t, k);
  if (uWc.y > .01) E += uWc.y * streaks(q, t, k);
  if (uWc.z > .01) E += uWc.z * haze(q, t, k);
  // and a ring of its own colours that draws in, then breathes out
  if (uRing.y > .001) { float th = .006 + .02 * uRing.y, d = abs(r0 - uRing.x);
    E += pal(atan(p.y, p.x) / 6.2831853 + uT * .07) * uRing.y * (th / (d + th)) * .9; }
  vec3 dark = 1. - exp(-(uBg + E) * 1.3);
  float al = 1. - exp(-dot(E, vec3(.3, .5, .2)) * 2.);
  vec3 tint = E / (max(max(E.r, E.g), E.b) + 1e-3);
  vec3 lite = mix(uBg, tint * .88, clamp(al, 0., 1.) * .92);
  vec3 col = mix(dark, lite, uLight);
  vec2 vv = vUv - .5; col *= 1. - .35 * dot(vv, vv) * (1. - uLight * .7);
  gl_FragColor = vec4(col, 1.);
}`;

function create(opts = {}) {
  const sound = opts.sound || (() => {});
  const S = {grow: 0, hatched: false, hatchAt: -9, tempo: 1, from: null, to: null, swelled: false, pulse: 0, lastT: 0, phase: 0,
    learn: null, fx: {twist: 0, ring: 0, ringK: 0, shift: 0},
    heard: null, au: {lvl: 0, low: 0, high: 0, bright: 0.5, pitch: 0, bend: 0, mod: 0, lastN: 0, ringAt: -9, ringV: 0}};
  const BLOOM = 2.8;   // seconds from the pale seed to the full piece
  let now = 0, cur = null, bgPage = [0.035, 0.035, 0.045];

  // ---------- WebGL, drawn small and scaled up (it is all soft light, so nothing is lost) ----------
  const glc = document.createElement('canvas');
  const gl = glc.getContext('webgl', {preserveDrawingBuffer: true, antialias: false, alpha: false}) || null;
  let prog = null, U = {};
  if (gl) {
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
    gl.useProgram(prog);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    for (const n of ['uRes', 'uT', 'uK', 'uSeed', 'uWa', 'uWb', 'uWc', 'uTwist', 'uShift', 'uRing', 'uC0', 'uC1', 'uC2', 'uC3', 'uBg', 'uSpeed', 'uTurb', 'uCount', 'uAngle', 'uScale', 'uSharp', 'uSym', 'uLight']) U[n] = gl.getUniformLocation(prog, n);
  }
  // a fine grain laid over everything, so the light has some tooth
  const grain = document.createElement('canvas'); grain.width = grain.height = 160;
  { const gg = grain.getContext('2d'), id = gg.createImageData(160, 160); for (let i = 0; i < id.data.length; i += 4) { const v = Math.random() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; } gg.putImageData(id, 0, 0); }
  let grainPat = null;

  // blend two designs: numbers and colours slide, families cross-fade, folds switch halfway
  function mix(a, b, u) {
    const w = {}; for (const f of FORM_KEYS) w[f] = lerp(a.w[f], b.w[f], u);
    const L3 = (x, y) => x.map((v, i) => lerp(v, y[i], u));
    return {w, cols: a.cols.map((c, i) => L3(c, b.cols[i])), bg: L3(a.bg, b.bg), light: lerp(a.light, b.light, u), sym: u < 0.5 ? a.sym : b.sym,
      speed: lerp(a.speed, b.speed, u), turb: lerp(a.turb, b.turb, u), count: lerp(a.count, b.count, u), angle: lerp(a.angle, b.angle, u),
      scale: lerp(a.scale, b.scale, u), sharp: lerp(a.sharp, b.sharp, u), seed: u < 0.5 ? a.seed : b.seed};
  }
  function render(W, H, D, k, t) {
    const s = Math.min(1, 900 / Math.max(W, H)) * 0.9, w = Math.max(2, Math.round(W * s)), h = Math.max(2, Math.round(H * s));
    if (glc.width !== w || glc.height !== h) { glc.width = w; glc.height = h; }
    gl.viewport(0, 0, w, h);
    gl.uniform2f(U.uRes, w, h); gl.uniform1f(U.uT, t); gl.uniform1f(U.uK, k); gl.uniform1f(U.uSeed, D.seed);
    gl.uniform3f(U.uWa, D.w.orb, D.w.ribbons, D.w.rim); gl.uniform3f(U.uWb, D.w.veil, D.w.gather, D.w.echo);
    gl.uniform3f(U.uWc, D.w.facets || 0, D.w.streaks || 0, D.w.haze || 0);
    gl.uniform1f(U.uTwist, S.fx.twist); gl.uniform1f(U.uShift, S.fx.shift || 0); gl.uniform2f(U.uRing, S.fx.ring, S.fx.ringK);
    D.cols.forEach((c, i) => gl.uniform3f(U['uC' + i], c[0], c[1], c[2]));
    gl.uniform3f(U.uBg, D.bg[0], D.bg[1], D.bg[2]);
    gl.uniform1f(U.uSpeed, D.speed * Math.sqrt(S.tempo)); gl.uniform1f(U.uTurb, D.turb); gl.uniform1f(U.uCount, D.count);
    // it never quite repeats: the lean drifts slowly
    gl.uniform1f(U.uAngle, D.angle + 0.18 * Math.sin(t * 0.05)); gl.uniform1f(U.uScale, D.scale * (1 + 0.04 * Math.sin(t * 0.13)));
    gl.uniform1f(U.uSharp, D.sharp); gl.uniform1f(U.uSym, D.sym); gl.uniform1f(U.uLight, D.light);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }
  // without WebGL: a few soft coloured glows, so there is still something
  function fallback(g, W, H, D, k, t) {
    g.fillStyle = `rgb(${D.bg.map(v => Math.round(v * 255)).join(',')})`; g.fillRect(0, 0, W, H);
    g.save(); g.globalCompositeOperation = D.light > 0.5 ? 'multiply' : 'lighter';
    const m = Math.min(W, H), n = Math.max(2, Math.round(D.count));
    for (let i = 0; i < n; i++) {
      const a = t * D.speed * (0.4 + 0.15 * i) + i * 2.4, x = W / 2 + Math.cos(a) * m * 0.18 * D.scale, y = H / 2 + Math.sin(a * 1.3) * m * 0.14 * D.scale, r = m * 0.3 * D.scale * (0.3 + 0.7 * k);
      const c = D.cols[i % 4].map(v => Math.round(v * 255)).join(','), gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, `rgba(${c},0.8)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    }
    g.restore();
  }

  // ---------- between the rounds: taking in what was just looked at ----------
  // After each glimpse the four pictures break up into motes of their own main colours, more and brighter from
  // the ones the eyes stayed on, and spiral into the glow. It draws in (a ring of light closing on it, a twist),
  // then breathes out (the ring rippling away, the twist unwinding) and settles a little bigger and a little more
  // like the reading so far: its colours and its kinds of motion lean that way, held back so the end still opens.
  //   learn({quads: [{x, y, w, h (0..1 of the screen), cols: [{rgb: [0..255 x3], w}], share, pts?: [{x, y, rgb}]}],
  //          design, amount})
  const seedNow = () => Object.assign({}, SEED, {bg: bgPage});
  const kOf = gr => 0.12 + 0.5 * sm(clamp(gr, 0, 1));
  function base(t) {   // the look before it blooms, at time t
    const L = S.learn; if (!L) return {D: seedNow(), k: kOf(S.grow)};
    const e = sm(clamp((t - L.at - 0.95) / 0.9, 0, 1));
    return {D: mix(L.from, L.to, e), k: lerp(L.k0, kOf(S.grow), e)};
  }
  function learn(info) {
    // the page's clock: it is not drawn while the pictures are up, so its own may be seconds behind
    const t = info.t === undefined ? now : (now = info.t), b = base(t), seed = seedNow();
    let to = seed;
    if (info.design) {   // the reading so far, with the page's own dark ground kept (the ground changes only at the end)
      const d = Object.assign({}, info.design, {bg: seed.bg, light: 0});
      to = mix(seed, d, clamp(info.amount || 0, 0, 0.6));
      // its colours come round sooner than its shape, so each round's colours can be seen arriving
      const ca = clamp(info.colour === undefined ? (info.amount || 0) * 1.8 : info.colour, 0, 0.9);
      to.cols = seed.cols.map((c, i) => c.map((x, j) => lerp(x, d.cols[i][j], ca)));
    }
    const dir = S.learn ? -S.learn.dir : 1, parts = [];
    for (const [qi, q] of (info.quads || []).entries()) {
      const cols = (q.cols && q.cols.length ? q.cols : [{rgb: [236, 232, 224], w: 1}]), tw = cols.reduce((s, c) => s + c.w, 0) || 1;
      // (given pts, the very pixels the eyes lit, where they are on the screen: those lift off instead)
      const pts = q.pts, n = pts ? pts.length : Math.round(8 + 46 * clamp(q.share, 0, 1));
      for (let i = 0; i < n; i++) {
        let r = Math.random() * tw, c = cols[0]; for (const cc of cols) { r -= cc.w; if (r <= 0) { c = cc; break; } }
        const p = pts ? pts[i] : {x: q.x + q.w * (0.08 + 0.84 * Math.random()), y: q.y + q.h * (0.08 + 0.84 * Math.random()), rgb: c.rgb};
        parts.push({x: p.x, y: p.y,
          rgb: p.rgb.map(v => Math.round(clamp(v * 1.15 + 18, 0, 255))).join(','), delay: Math.random() * 0.28 + qi * 0.03,
          dur: 0.55 + Math.random() * 0.3, swirl: dir * (0.9 + Math.random() * 1.1), size: 0.8 + Math.random() * 1.8,
          bright: 0.35 + 0.65 * clamp(q.share * 1.6, 0, 1), endR: 0.05 + Math.random() * 0.45});
      }
    }
    S.learn = {at: t, from: b.D, to, k0: b.k, dir, parts};
    sound('absorb');
  }
  // the ring, the twist and the in-breath, from how long ago it started taking things in
  function learnFx(t, k) {
    const L = S.learn, fx = S.fx; fx.twist = 0; fx.ringK = 0;
    if (!L) return k;
    const a = t - L.at, R = 0.52 * 0.85 * (0.3 + 0.7 * k);   // the glow's edge, in the shader's units
    if (a < 1.05) {
      const i = sm(clamp((a - 0.45) / 0.6, 0, 1));
      fx.twist = L.dir * 1.5 * i; fx.ring = lerp(1.25, R * 1.05, i); fx.ringK = 0.75 * sm(clamp((a - 0.35) / 0.4, 0, 1));
      return k * (1 - 0.16 * i);
    }
    const u = a - 1.05;
    fx.twist = L.dir * 1.5 * Math.exp(-3.2 * u) * Math.cos(6 * u);
    if (u < 1.2) { fx.ring = R * 1.05 + u * 1.5; fx.ringK = 0.75 * (1 - u / 1.2) ** 2; }
    return k * (1 - 0.16 * Math.exp(-6 * u)) * (1 + 0.1 * Math.sin(Math.PI * clamp(u / 0.9, 0, 1)) * Math.exp(-u));
  }
  // the motes, drawn over the pictures as they go
  function drawLearn(g, W, H, t) {
    const L = S.learn; if (!L || S.hatched) return;
    const a = t - L.at; if (a > 1.3) return;
    const cx = W / 2, cy = H / 2, Rpx = 0.52 * 0.85 * (0.3 + 0.7 * base(t).k) * H / 2;
    const at = (p, u) => {
      const sx = p.x * W - cx, sy = p.y * H - cy, r0 = Math.hypot(sx, sy), a0 = Math.atan2(sy, sx), e = u * u;
      const r = lerp(r0, Rpx * p.endR, e), an = a0 + p.swirl * e;
      return [cx + Math.cos(an) * r, cy + Math.sin(an) * r];
    };
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    for (const p of L.parts) {
      const u = (a - p.delay) / p.dur; if (u <= 0 || u >= 1) continue;
      const al = p.bright * sm(clamp(u / 0.18, 0, 1)) * (u > 0.85 ? (1 - u) / 0.15 : 1);
      const [x, y] = at(p, u), [x0, y0] = at(p, Math.max(0, u - 0.09));
      g.strokeStyle = `rgba(${p.rgb},${(al * 0.55).toFixed(3)})`; g.lineWidth = p.size;
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x, y); g.stroke();
      g.fillStyle = `rgba(${p.rgb},${(al * 0.22).toFixed(3)})`; g.beginPath(); g.arc(x, y, p.size * 3.2, 0, TAU); g.fill();
      g.fillStyle = `rgba(${p.rgb},${al.toFixed(3)})`; g.beginPath(); g.arc(x, y, p.size, 0, TAU); g.fill();
    }
    g.restore();
  }

  function hatch(design) { S.from = base(now).D; S.k0 = base(now).k; S.to = design; S.hatched = true; S.hatchAt = now; S.swelled = false; S.fx.twist = S.fx.ringK = 0; }
  function draw(g, W, H, t, finish = 0) {
    now = t;
    let D, k;
    if (!S.hatched) { const b = base(t); D = b.D; k = learnFx(t, b.k); }
    else {
      const u = clamp((t - S.hatchAt) / BLOOM, 0, 1), e = sm(u);
      if (!S.swelled) { S.swelled = true; sound('swell'); }
      D = mix(S.from || seedNow(), S.to, e); k = lerp(S.k0 === undefined ? kOf(S.grow) : S.k0, 1, sm(clamp(u * 1.3, 0, 1)));
    }
    // on the last screen it moves with the sound being played (see hear): never on its own, never at random
    const dt = clamp(t - S.lastT, 0, 0.1); S.lastT = t;
    let speedUp = 0;
    if (S.hatched) {
      const A = S.au, h = S.heard;
      // each measure follows the sound quickly as it rises and lets go more slowly, the way a room rings on
      const follow = (cur, x, up, down) => cur + (x - cur) * (1 - Math.exp(-dt / (x > cur ? up : down)));
      if (h) {
        A.lvl = follow(A.lvl, h.level, 0.035, 0.3);
        A.low = follow(A.low, h.low * h.level, 0.05, 0.45);
        A.high = follow(A.high, h.high * h.level, 0.04, 0.3);
        A.bright = follow(A.bright, h.level > 0.05 ? h.bright : A.bright, 0.12, 0.8);
        A.pitch = follow(A.pitch, clamp((h.pitch - 60) / 24, -1.5, 1.5), 0.2, 1.5);
        A.bend = follow(A.bend, h.bend / 2, 0.06, 0.18);
        A.mod = follow(A.mod, h.mod, 0.1, 0.3);
        if (h.last && h.last.n !== A.lastN) { A.lastN = h.last.n; A.ringAt = t; A.ringV = h.last.vel / 127; }
      } else { A.lvl = follow(A.lvl, 0, 1, 0.3); A.low = follow(A.low, 0, 1, 0.45); A.high = follow(A.high, 0, 1, 0.3); }
      // louder: it swells and stirs faster; more bass: it spreads wider; more treble: its edges fray; a brighter
      // tone: crisper; higher notes slide its colours along and tilt it; the bend twists it; modulation ruffles it
      const on = A.lvl;
      D = Object.assign({}, D, {
        scale: D.scale * (1 + 0.07 * on + 0.16 * A.low),
        turb: clamp(D.turb + 0.3 * A.high + 0.18 * A.mod * on, 0, 1),
        sharp: clamp(D.sharp + 0.35 * (A.bright - 0.5) * on, 0, 1),
        angle: D.angle + 0.35 * A.pitch
      });
      k *= 1 + 0.2 * on;
      speedUp = 1.5 * on;
      S.fx.shift = 0.12 * A.pitch;
      S.fx.twist = 0.55 * A.bend;
      // each note sends one ring of light out from the middle, as strong as it was struck
      const ra = t - A.ringAt;
      if (ra < 2.4) { S.fx.ring = 0.04 + ra * 0.85; S.fx.ringK = 0.5 * A.ringV * Math.exp(-ra * 1.6); } else S.fx.ringK = 0;
    }
    if (!S.hatched) S.phase = t; else S.phase += dt * (1 + speedUp);   // its own clock, so it can hurry while sounding
    cur = D;
    if (gl) { render(W, H, D, k, S.phase); g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(glc, 0, 0, W, H); g.restore(); }
    else fallback(g, W, H, D, k, t);
    if (!grainPat) grainPat = g.createPattern(grain, 'repeat');
    g.save(); g.globalAlpha = D.light > 0.5 ? 0.05 : 0.035; g.globalCompositeOperation = 'overlay'; g.fillStyle = grainPat; g.fillRect(0, 0, W, H); g.restore();
    if (finish > 0 && S.to) title(g, W, H, finish);
  }
  // its title, small and quiet in the corner, like a caption on a gallery wall
  function title(g, W, H, a) {
    const s = clamp(Math.min(W, H) * 0.024, 13, 20), lightBg = S.to.light > 0.5;
    g.save(); g.globalAlpha = a * 0.85;
    g.font = '300 ' + s + 'px ' + FONT; g.textAlign = 'right'; g.textBaseline = 'alphabetic';
    g.fillStyle = lightBg ? 'rgba(29,31,34,0.8)' : 'rgba(244,242,236,0.78)';
    if ('letterSpacing' in g) g.letterSpacing = (s * 0.12).toFixed(1) + 'px';
    g.fillText(S.to.title, W - 28, H - 32);
    if ('letterSpacing' in g) g.letterSpacing = '0px';
    g.restore();
  }

  // ---------- the plain pictures in the rounds, drawn as light on dark to match ----------
  function drawChoice(g, key, nm, x, y, w, h, t) {
    const m = Math.min(w, h), s = m * 0.3, cx = x + w / 2, cy = y + h / 2, ink = '#f1eee6';
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    g.fillStyle = '#0c0d11'; g.fillRect(x, y, w, h);
    const col = window.CreatureArt && CreatureArt.COLOUR[nm];
    if (key === 'colour' && col) {
      const gr = g.createRadialGradient(cx, cy, 0, cx, cy, Math.hypot(w, h) * 0.6);
      gr.addColorStop(0, col.fill); gr.addColorStop(0.55, col.fill); gr.addColorStop(1, col.shade);
      g.fillStyle = gr; g.fillRect(x, y, w, h); g.restore(); return;
    }
    g.strokeStyle = g.fillStyle = ink; g.lineWidth = Math.max(2, m * 0.012); g.lineCap = g.lineJoin = 'round';
    g.shadowColor = 'rgba(255,250,240,0.75)'; g.shadowBlur = m * 0.035;
    const path = pts => { g.beginPath(); pts.forEach(([a, b], i) => i ? g.lineTo(cx + a * s, cy + b * s) : g.moveTo(cx + a * s, cy + b * s)); };
    const dot = (a, b, r) => { g.beginPath(); g.arc(cx + a * s, cy + b * s, r * s, 0, TAU); g.fill(); };
    const ring = (a, b, r) => { g.beginPath(); g.arc(cx + a * s, cy + b * s, r * s, 0, TAU); g.stroke(); };
    if (key === 'shape') {
      const n = nm === 'spiky' ? 18 : 72, pts = [];
      for (let i = 0; i < n; i++) {
        const th = i / n * TAU - Math.PI / 2; let c = Math.cos(th), sn = Math.sin(th), r = 1;
        if (nm === 'spiky') r = i % 2 ? 0.72 : 1.12;
        if (nm === 'lumpy') r = 1 + 0.14 * Math.abs(Math.sin(th * 4.5 + 0.3)) - 0.06;
        if (nm === 'wobbly') r = 1 + 0.07 * Math.sin(th * 4 + t * 6) + 0.04 * Math.sin(th * 7 - t * 4.5);
        if (nm === 'boxy') { c = Math.sign(c) * Math.abs(c) ** 0.4; sn = Math.sign(sn) * Math.abs(sn) ** 0.4; r = 0.9; }
        const sx = nm === 'tall' ? 0.78 : nm === 'wide' ? 1.3 : 1, sy = nm === 'tall' ? 1.3 : nm === 'wide' ? 0.78 : 1;
        pts.push([c * r * sx, sn * r * sy]);
      }
      path(pts); g.closePath(); g.stroke();
    } else if (key === 'eyes') {
      if (nm === 'one') dot(0, 0, 0.5);
      else if (nm === 'three') [[-0.6, 0.25], [0, -0.45], [0.6, 0.25]].forEach(([a, b]) => dot(a, b, 0.24));
      else if (nm === 'stalks') [-0.4, 0.45].forEach(a => { path([[a, 1.1], [a - 0.12, 0.3], [a + 0.05, -0.4]]); g.stroke(); dot(a + 0.05, -0.55, 0.2); });
      else if (nm === 'googly') { ring(-0.35, -0.05, 0.6); dot(-0.3 + Math.sin(t * 3) * 0.15, 0.25, 0.2); ring(0.62, 0.2, 0.3); dot(0.62 + Math.cos(t * 4) * 0.08, 0.34, 0.1); }
    } else if (key === 'line') {
      g.lineWidth = Math.max(2, m * 0.016);
      if (nm === 'noodle') path(Array.from({length: 60}, (_, i) => { const u = -1.5 + i / 59 * 3; return [u, Math.sin(u * 4 + t) * 0.38]; }));
      else if (nm === 'zigzag') path(Array.from({length: 9}, (_, i) => [-1.5 + i / 8 * 3, i % 2 ? -0.42 : 0.42]));
      else if (nm === 'straight') path([[-1.4, 0.6], [1.4, -0.6]]);
      else if (nm === 'spring') path(Array.from({length: 160}, (_, i) => { const u = i / 159, a = u * TAU * 6; return [-1.4 + u * 2.8 + Math.cos(a) * 0.2, Math.sin(a) * 0.42]; }));
      g.stroke();
    }
    g.restore();
  }

  return {hatch, draw, drawChoice, learn, drawLearn, setTempo: v => { S.tempo = v; }, grow: k => { S.grow = k; }, hatched: () => S.hatched,
    // hear(synth.listen()) each frame on the last screen (null when nothing is playing)
    hear: info => { S.heard = info; },
    setPage: rgb => { bgPage = rgb; }, gl: !!gl,
    name: () => ({name: S.to ? S.to.title : ''}),
    debug: () => ({design: S.to, cur, grow: S.grow, hatched: S.hatched, now, fx: S.fx, au: S.au, heard: S.heard, learn: S.learn && {at: S.learn.at, parts: S.learn.parts.length, to: S.learn.to}})};
}
return {create, design, FORM_MOODS};
})();
