// The page side of Drawn: the eyes, the rounds, the reading, the last screen, the sound and the result links.
// What the eyes make is picked by <html data-art="aura"> (index.html); without it, it would hatch a creature
// (creature-art.js, which also draws the plain shape and colour pictures in the rounds).
{
const WEBGAZER_URL = 'https://cdn.jsdelivr.net/npm/webgazer@3.5.3/dist/webgazer.js';
const FACE_MESH_PATH = 'https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh@0.4.1633559619';
// Nine glimpses of four pictures: photographs of skies, lands, light, living things and made things. Nothing is
// chosen. Each glimpse lasts the same time whatever the eyes do, and all that is kept is how they moved. The first
// glimpse asks the same question of everyone (one calm, one charged, one glowing, one geometric); after that each is
// picked from the way the eyes have leant so far, a little further down that way, so the run narrows into one
// feeling and then refines it, instead of mixing everything together. The piece is read from all of it at the end.
const GLIMPSES = 9, GLIMPSE = 3600, DEAD = 0.07;
const KIND = {sky: 'Pl', land: 'Pl', light: 'Pl', life: 'Al', thing: 'Mk', colour: 'Ab', shape: 'Ab', eyes: 'Ab', line: 'Ab'};
// The page has no photos of its own: every photo is found on Wikimedia Commons as the run goes (live-photos.js),
// the opening four by words alone and the rest by the way the eyes lean, and kept for as long as the page is open.
// A link names them by their Commons page number. The only pictures the page has itself are the plain ones it draws
// (colours, shapes, dots, lines): they stand in when Commons can't be reached.
const ALL = ['colour', 'shape', 'eyes', 'line'].flatMap(key => CreatureArt.CHOICES[key].map(name => ({key, name, abstract: true, src: 'choice:' + key + ':' + name})));
const LIVE = [], liveBy = new Map();   // src -> live photo
const findPhoto = src => liveBy.get(src) || ALL.find(q => q.src === src);
const knownTitles = new Set();          // (the Commons titles already found, so a search doesn't bring them twice)
// Links made when the page still had its own photos name them by their place in its list. These are those photos'
// Commons page numbers, in that order (blank where the list had a plain picture), so the credits of an old link can
// still be asked of Commons.
const OLD_PHOTOS = ('wfgww.11qp5n.qgcb.fjtas.197vth.26zdec.aipv.12e0h1.35wi2z.oyfc.nt6t2.25wemp.elaac.286pgy.1n21us.2x94sd.2c2goo.n5fq.ohzad.2d6h.' +
  '25wema.2d3xi.swy39.204li4.1i8en0.qlq38.owyxq.130d3.1tkie5.1gls4.wz30t.v93u.1t6o2j.6ti3y.63a1s.hycjv.9i58l.ntv7l.o5n38.2krrgq.1cxph9.nj3ig.' +
  '1but9n.21kuc.aamce.3d410.1ior7g.25pjb.1zscg3.1uzih9.1h7yz.1xmb3e.1xlueh.3m1jh.1i41mi.33v5z1.rrsjo.5t0fp.2go0vo.2jh2c9.106la1.1jhudl.301cvx.' +
  'xutq3.6uymq.2iasxo.2z33pk.2hcwo9.2enykv.cc4d.38vj1b..........................39x7tr.20sjwz.7j89p.122urc.231vh3.14ik3g.d4j2y.scm0f.gzcxy.' +
  '2mtw0c.av4mt.ysmce.1u0unx.2exsk1.155er3.1f4a36.36k5gn.3oj99.13xarz.2zqvtu.259wr8.27nmx.3xj6u.18v2u7.3fucs.25qin.192pb.1du783.bfv8p.1w05hd.' +
  '1bn479.hsr7i.hs78r.lh262.1i7kxx.1vczvu.2owr3d.ypuh0.v076z.2gi07.55x1j.k8ulw.kt266.edw0i.jlvnl.rb3qa.10g2pj.1qhle.27kand.1xjdh.290ad.qzdch.' +
  '7k50k.6egnb.2mfj.18rlgg.9lm1.r8wzy.p5y8j.25j506.9ghy.fv9lk.9cywn.3a3aei.2l2zju.2cuxu4.2kkr49.yr7o5.33v5z1.b3p4m.13mp03.2xjrgz.n5oi2.pgbf0.' +
  '1b9kwm.1kj011.2zoey9.1rf5qu.eo009.1njqvq.2zqst6.1fe4ko.25rwa9.vm6iz.n2j6k.1ln25.1xjet7.21ea6.5apm7.ntwrm.4ekzc.2blsg.1ng3tu.vzqwd.2doh2n.' +
  'dyyss.oeojc.scle7.2ptgx3.t7n0p.da7ws.v4pxt.2lo46w.5ndqk.qqznz.ne6y2.3cu8no.1laeuk.2fqhx5.fj41u.203bg2.2y9gjm.kkw71.cvrm.585bb.2t5nx5.ag2q9.' +
  '3jfpf.3ny7v.gklr.4dtp.rpbxg.vbuif.otyvt.hwzx.d5tr7.3qm8n.g9bq2.la1kw.idweu.1sgdpv.1sgdpy.2ga8k7.13gdp1.2v15ue.weioi.2pzc9a.i0yhx.bggbo.' +
  '1joeel.224gk2.13hp14.p37ur.omm06.cdr1o.1vi3ks.795mn.1sztf.4537.12i178.s1fqp.b9fzt.13vfzn.ctzqs.glhv9.1j9sa7.2ppsl0.2xlic2.2ah472.20c94i.' +
  'pxq3k.32n26p.oyp0z.1dpe6.2u2hxm.uap02.ywjj3.25coxk.18dzn1.1x8rfv.24zvuj.hky5a.wnnlb.2nw8l3.5exdd.2ez24.1wepgb.ll49l.x1k7.vg4ki.w1zc4.as4km.' +
  '2ygo7d.1c9h6m.18x5vb.27lug6.uy6e2.onkj.1uxdzc.by2rj').split('.').map(s => s ? parseInt(s, 36) : 0);
// zoom, night, motion, alive; null for the plain tiles, which have no say
const META_K = ['zoom', 'night', 'motion', 'alive'];
const metaOf = p => p.abstract ? null : p.meta || null;

// ---------- what each picture feels like ----------
// 0..1: calm, charged, glowing, flowing, clustered, geometric (a photo's from its words and pixels; the plain
// tiles' by hand). Together with what the pixels say (light, colourful, warm, busy, and their colour) this is the
// picture's vibe.
const MOODS = ['Cm', 'Ch', 'Gl', 'Fl', 'Cl', 'Ge'];
const TILE_TAGS = {
  shape: {spiky: [0, 1, 0, 0, .2, .4], lumpy: [.6, .1, 0, .2, .6, 0], wobbly: [.3, .5, 0, .8, .2, 0], boxy: [.7, 0, 0, 0, 0, 1], tall: [.6, .1, 0, .3, 0, .6], wide: [.8, 0, 0, .3, 0, .5]},
  eyes: {one: [.7, 0, .4, 0, 0, .8], three: [.3, .3, .2, 0, .9, .6], stalks: [.3, .5, .1, .3, .5, .2], googly: [.1, .8, 0, .2, .4, .2]},
  line: {noodle: [.5, .3, 0, 1, 0, 0], zigzag: [0, 1, .2, .2, 0, .6], straight: [.8, 0, 0, .2, 0, 1], spring: [.1, .9, 0, .6, .3, .4]}
};
function tagsOf(p) {
  if (!p.abstract) return p.tags || [.5, .3, .3, .3, .2, .3];
  if (p.key === 'colour') { const c = CreatureArt.hsl(CreatureArt.COLOUR[p.name].fill); return [c.l > .65 ? .7 : .4, c.s > .6 && (c.h < 70 || c.h > 300) ? .5 : .2, .3, .1, 0, .3]; }
  return (TILE_TAGS[p.key] || {})[p.name] || [.5, .3, .2, .2, .2, .3];
}
// the vibe as one list of numbers: the six moods, then light/colourful/warm/busy, then its colour as a point on a
// wheel, then how near or far, night or day, still or moving and living or not it is
const VW = [1, 1, 1, 1, 1, 1, .55, .55, .55, .55, .7, .7, .5, .5, .5, .5];
function vibe(p) {
  const f = feats.get(p.src) || {}, v = tagsOf(p).slice(), n = x => x === null || x === undefined ? .5 : x;
  v.push(n(f.light), n(f.sat), n(f.warm), n(f.busy));
  const hc = f.hue === null || f.hue === undefined ? 0 : Math.min(1, (f.chroma || 0) * 3) * .5;
  v.push(hc * Math.cos(f.hue * Math.PI / 180 || 0), hc * Math.sin(f.hue * Math.PI / 180 || 0));
  const m = metaOf(p) || [];
  for (let i = 0; i < 4; i++) v.push(n(m[i]));
  return v;
}
const vdist = (a, b) => Math.sqrt(a.reduce((s, x, i) => s + VW[i] * (x - b[i]) ** 2, 0));

const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
const el = id => document.getElementById(id);
let W = 0, H = 0, dpr = 1;
let mode = 'intro', phase = 'intro', phaseAt = 0;
const ptr = {x: 0, y: 0, in: false, t: 0};
const eye = {base: 0, ear: 0, closed: false, closedAt: 0, seenAt: 0, ref: null};
const gz = {t: 0, has: false};
const STYLE = document.documentElement.dataset.style || 'doodle';
// the page's paper colour and ink come from its CSS, so each look sets them in one place
const css = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
const BG = css('--bg') || '#fafaf7', DOT = css('--dot') || '#2b2e33';
const BGRGB = (h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).join(','))(/^#[0-9a-f]{6}$/i.test(BG) ? BG : '#fafaf7');
const DOTRGB = (h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).join(','))(/^#[0-9a-f]{6}$/i.test(DOT) ? DOT : '#2b2e33');
// what the eyes make: a creature (creature-art.js) or, with <html data-art="aura">, a field of light (aura-art.js)
const ENGINE = document.documentElement.dataset.art === 'aura' ? window.AuraArt : window.CreatureArt;
// ver: the link version the result belongs to (see "a result as a link"); older links keep the older way of designing
const LINK_V = 4;
const designFor = (p, ver = LINK_V) => ENGINE.design ? ENGINE.design(p, Math.random, ver) : ENGINE.fromProfile(p);
const newArt = () => { const a = ENGINE.create({sound: sfx, style: STYLE}); if (a.setPage) a.setPage(BGRGB.split(',').map(v => v / 255)); return a; };
let plan = [], round = 0, glimpses = [], profile = null, art = newArt(), show = null, calib = null, cameraOn = false;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

const smooth = t => t * t * (3 - 2 * t);
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function setPhase(p) { phase = p; phaseAt = performance.now(); document.body.classList.toggle('rounds', p !== 'intro' && p !== 'reveal'); }

// ---------- images ----------
const cache = new Map();
function loadUrl(url) {
  if (!cache.has(url)) cache.set(url, new Promise(ok => {
    const im = new Image(); im.crossOrigin = 'anonymous';
    im.onload = () => ok(im); im.onerror = () => ok(null);
    im.src = url;
  }));
  return cache.get(url);
}
// Every picture is measured up front from a small copy (Wikimedia's 330 px thumbnail), which is all choosing needs;
// the full-size picture is only fetched once it has been chosen for a glimpse, so a run downloads the three dozen
// pictures it shows rather than all of them.
const thumbUrl = src => src.replace(/\/\d+px-([^/]+)$/, '/330px-$1');
const ready = new Map();   // src -> the full-size image, once chosen and arrived
const small = new Map();   // src -> the small copy (shown instead if the full one is slow to come)
const feats = new Map();   // src -> what the picture is like: light, sat, hue, chroma, warm, busy, vert (null where it has no say)
function load(photo) {   // the full-size picture
  return loadUrl(photo.src).then(im => { if (im) ready.set(photo.src, im); return im; });
}
const shown = new Set();
// a new run: and the opening four looked for straight away (search: false for a result opened from a link)
function makePlan(search = true) {
  plan = []; shown.clear(); cropsMade.clear();
  for (const p of ALL) feats.set(p.src, tileFeat(p));
  if (search) findOpening();
}
// the glimpse for this round, picked once its photos are here (the opening four's searches, or the live photos
// being looked for during the glimpse before), or after a wait regardless; its pictures start coming at full size
// straight away
function ensureGlimpse(r, waited) {
  if (!plan[r] && (r === 0 ? openingReady() || waited > 9000 : !steering || waited > 2600)) {
    plan[r] = pickGlimpse(r);
    plan[r].opts.forEach(p => { if (!p.abstract) load(p); });
  }
  return !!plan[r];
}
// ready when its pictures have come at full size (or, if they are slow, after a while with the small copies)
function roundReady(r, waited = 0) { return !!plan[r] && plan[r].opts.every(p => p.abstract || ready.has(p.src) || (waited > 3500 && small.has(p.src))); }

// How one glimpse shared out the eyes' attention: by time spent, with a bonus for the quarter looked at first
// (the glance before thinking) and for each time the eyes came back to a picture after leaving it (being drawn back
// says more than a long stare). Later glimpses count for more, since by then they are refining one feeling.
function shares(g) {
  const tot = g.dwell.reduce((a, b) => a + b, 0) || 1;
  const raw = g.dwell.map((d, q) => d / tot + (q === g.firstQ ? 0.35 : 0) + 0.1 * Math.min(2, Math.max(0, ((g.visits && g.visits[q]) || 0) - 1)));
  const sum = raw.reduce((a, b) => a + b, 0);
  return raw.map(x => x / sum);
}
// How the eyes spread themselves over one glimpse: 1 when they stayed on one picture, 0 when they shared their time
// evenly over all four (from the entropy of where the time went)
function fixation(g) {
  const tot = g.dwell.reduce((a, b) => a + b, 0); if (tot <= 0) return 0.5;
  let H = 0; for (const d of g.dwell) { const s = d / tot; if (s > 0) H -= s * Math.log(s); }
  return 1 - H / Math.log(4);
}
// ...and how much they came back: returns to the favourite count most, returns to the others a little
function returning(g) {
  if (!g.visits) return 0;
  const fav = g.dwell.indexOf(Math.max(...g.dwell)), back = g.visits.map(v => Math.max(0, v - 1));
  return Math.min(1, 0.4 * Math.min(back[fav], 2) + 0.15 * (back.reduce((a, b) => a + b, 0) - back[fav]));
}
// the habit so far, over the glimpses seen (0.5 before there is anything to go on)
function habitSoFar(f) {
  const used = glimpses.filter(g => g.seen > 0.3); if (!used.length) return 0.5;
  return used.reduce((s, g) => s + f(g) * g.seen, 0) / used.reduce((s, g) => s + g.seen, 0);
}
const FIX_K = x => clamp((x - 0.12) / 0.55, 0, 1);   // fixation as read (rarely above ~0.7) onto 0..1
const roundWeight = i => 0.6 + 0.8 * i / (GLIMPSES - 1);
function attended() {
  const out = [];
  glimpses.forEach((g, i) => { if (g.seen <= 0.3) return; const a = shares(g); g.items.forEach((it, q) => out.push({it, a: a[q], w: roundWeight(i)})); });
  return out;
}
// Where the eyes are heading: what they favoured, pushed on past it in the direction they chose away from what
// they were offered. The next pictures are looked for there.
// second: only the runner-up of each glimpse, for eyes that roam between two kinds of thing (see pickGlimpse)
const PUSH = 0.8;
function second() {
  const out = [];
  glimpses.forEach((g, i) => { if (g.seen <= 0.3) return; const a = shares(g), q = a.map((x, k) => [x, k]).sort((x, y) => y[0] - x[0])[1][1]; out.push({it: g.items[q], a: a[q], w: roundWeight(i)}); });
  return out;
}
function heading(runnerUp) {
  const A = runnerUp ? second() : attended(); if (!A.length) return null;
  const n = VW.length, att = new Array(n).fill(0), off = new Array(n).fill(0);
  let aw = 0, ow = 0;
  for (const {it, a, w} of A) { const v = vibe(it); for (let i = 0; i < n; i++) { att[i] += v[i] * a * w; off[i] += v[i] * 0.25 * w; } aw += a * w; ow += 0.25 * w; }
  return att.map((x, i) => x / aw + PUSH * (x / aw - off[i] / ow));
}
// One glimpse of four. The first asks the same question every time (below). After that most of the four are close
// to where the eyes are heading but different from each other (so the eyes have something to choose between, and
// the feeling gets sharper), and one is a foil from somewhere else, so an early glance can't lock the whole run in.
// The foil goes in the last third.
// From the fifth glimpse on, the pictures the eyes liked best can come back as close-ups of one part of them, so a
// feeling with only a handful of pictures can still be gone into further rather than diluted.
const cropsMade = new Map();
function closeUps() {
  const fav = new Map();
  for (const {it, a, w} of attended()) if (!it.abstract) fav.set(it.src, (fav.get(it.src) || 0) + a * w);
  return [...fav.entries()].sort((x, y) => y[1] - x[1]).slice(0, 5).flatMap(([src]) => {
    const base = findPhoto(src), n = cropsMade.get(src) || 0;
    return !base || n >= 2 || !ready.has(src) ? [] : [Object.assign({}, base, {id: src + '#' + (n + 1), crop: {z: 1.8 + Math.random() * 0.5, fx: 0.15 + Math.random() * 0.7, fy: 0.15 + Math.random() * 0.7}})];
  });
}
// How the eyes have been looking steers it too. Eyes that settle on one picture get closer matches sooner (they know
// what they want; go further in). Eyes that roam over all four keep getting a wider spread, and when they keep a
// clear second favourite, one of the close matches is looked for near that instead, so a run can follow two
// threads at once rather than being narrowed to one.
// The opening four are always the same four kinds of thing, as far apart as the moods go: one calm, one charged,
// one glowing, one geometric (each as purely that as can be found), so everyone's first choice is the same question
// and can be compared. Which picture stands for each kind is drawn fresh every time, from the few that fit it best,
// so no two runs open on the same four photos.
const OPENING = [0, 1, 2, 5];   // Cm, Ch, Gl, Ge in MOODS
// Photos this browser has shown lately are less likely to come up again (fading over a few days). Only which photos
// were shown is kept, only in this browser (localStorage), and never anything about the eyes.
const RECENT_KEY = 'drawn.recent', RECENT_DAYS = 4;
let recent = null;
function recentMap() {
  if (recent) return recent;
  try { recent = JSON.parse(localStorage.getItem(RECENT_KEY) || '{}') || {}; } catch (err) { recent = {}; }
  return recent;
}
function remember(ps) {
  const R = recentMap(), now = Date.now();
  for (const p of ps) if (!p.abstract) R[p.src] = now;
  for (const [k, t] of Object.entries(R)) if (now - t > RECENT_DAYS * 864e5) delete R[k];
  try { localStorage.setItem(RECENT_KEY, JSON.stringify(R)); } catch (err) {}
}
// 1 for a photo shown a moment ago, fading to 0 over the days
const staleness = p => { if (p.abstract) return 0; const t = recentMap()[p.src]; return t ? Math.max(0, 1 - (Date.now() - t) / (RECENT_DAYS * 864e5)) : 0; };
// The opening four are found by words alone: one search per kind on that kind's own words (fog, mist, reflection…;
// lightning, surf…; aurora, glow…; symmetry, staircase…), started as the page opens so they are usually here before
// the eyes are ready. Of what comes back, each kind takes one of the photos whose own words (title and categories)
// say that kind most purely, so the first question is asked the same way every time, with photos nobody picked.
let openingJob = null;   // {kinds: kind -> the photos its search found, left: searches still going, done}
function findOpening() {
  const job = openingJob = {kinds: new Map(OPENING.map(k => [k, []])), left: window.LivePhotos ? OPENING.length : 0};
  job.done = Promise.all(window.LivePhotos ? OPENING.map(k => {
    const words = shuffle(window.LivePhotos.LEANS[MOODS[k]].slice()).slice(0, 4);
    return window.LivePhotos.search(words, knownTitles).then(cs => Promise.all(cs.map(c => addLive(c).then(p => { if (p) job.kinds.get(k).push(p); }))))
      .catch(() => {}).then(() => { job.left--; });
  }) : []);
}
// ready once each kind has a few to choose from, or every search has come back
const openingReady = () => !openingJob || !openingJob.left || [...openingJob.kinds.values()].every(ps => ps.length >= 3);
function opening() {
  const picked = [], others = k => OPENING.filter(j => j !== k);
  for (const k of shuffle(OPENING.slice())) {
    const mine = openingJob ? openingJob.kinds.get(k) : [];
    // (how purely its words say this kind: this mood, less the strongest of the other three; found by this kind's
    // own search counts for something too)
    const fit = p => (mine.includes(p) ? 0.3 : 0) + (p.wordMoods ? p.wordConf * (p.wordMoods[k] - 0.6 * Math.max(...others(k).map(j => p.wordMoods[j]))) : 0) - 2.5 * staleness(p);
    let best = LIVE.filter(p => !shown.has(p.src) && !picked.includes(p) && (p.wordMoods || mine.includes(p))).map(p => [p, fit(p)]).sort((a, b) => b[1] - a[1]).slice(0, 4);
    // (nothing from Commons: the plain picture that is most this kind)
    if (!best.length) best = ALL.filter(p => !picked.includes(p)).map(p => { const t = tagsOf(p); return [p, t[k] - 0.6 * Math.max(...others(k).map(j => t[j]))]; }).sort((a, b) => b[1] - a[1]).slice(0, 3);
    picked.push(best[Math.floor(Math.random() * best.length)][0]);
  }
  return picked;
}
function pickGlimpse(r) {
  if (r === 0) { const o = opening(); o.forEach(p => shown.add(p.src)); return {opts: shuffle(o)}; }
  // live photos only; the plain pictures fill in only when Commons has brought too few (and may come again then)
  const live = LIVE.filter(p => !shown.has(p.src) && feats.has(p.src)), short = live.length < 6, fresh = ALL.filter(p => !shown.has(p.src));
  const cands = live.concat(r >= 4 ? closeUps() : [], short ? (fresh.length >= 4 ? fresh : ALL) : []);
  const T = heading(), fx = FIX_K(habitSoFar(fixation)), focus = clamp(r / (GLIMPSES - 1) * (0.7 + 0.6 * fx), 0, 1);
  const T2 = T && r >= 2 && fx < 0.45 ? heading(true) : null;
  const nNear = !T ? 0 : Math.min(4, (r < 3 ? 2 : r < 6 ? 3 : 4) + (fx > 0.65 && r < 3 ? 1 : 0)), maxPlain = short ? 4 : 0;
  const spreadK = 0.45 * (1.4 - 0.8 * fx);
  const picked = [], pv = [];
  for (let i = 0; i < 4; i++) {
    const near = i < nNear, aim = T2 && i === nNear - 1 ? T2 : T;
    const scored = [];
    for (const p of cands) {
      if (picked.includes(p) || (p.abstract && picked.filter(o => o.abstract).length >= maxPlain)) continue;
      if (p.crop && (!near || picked.some(o => o.src === p.src) || picked.filter(o => o.crop).length >= 2)) continue;
      const v = vibe(p), d = aim ? vdist(v, aim) : 0, spread = pv.length ? Math.min(...pv.map(o => vdist(o, v))) : 1;
      const s = near ? -d * (1 + 2 * focus) + spreadK * Math.min(spread, 0.8) - (p.abstract ? 0.3 * focus : 0) - (p.crop ? 0.12 : 0) + Math.random() * 0.15
        : (T ? 0.6 * vdist(v, T) : 0) + spread - (p.abstract ? 0.3 : 0) + Math.random() * 0.3;
      scored.push([p, s - (p.crop ? 0 : 0.6 * staleness(p))]);
    }
    if (!scored.length) break;
    // not always the single best fit: one of the few best, the better ones likelier, so runs that head the same
    // way still see different pictures
    scored.sort((a, b) => b[1] - a[1]);
    const top = scored.slice(0, 5), wts = top.map(x => Math.exp((x[1] - top[0][1]) / 0.08));
    let u = Math.random() * wts.reduce((a, b) => a + b, 0), best = top[0][0];
    for (let k = 0; k < top.length; k++) { u -= wts[k]; if (u <= 0) { best = top[k][0]; break; } }
    picked.push(best); pv.push(vibe(best));
  }
  picked.forEach(p => { shown.add(p.src); if (p.crop) cropsMade.set(p.src, (cropsMade.get(p.src) || 0) + 1); });
  return {opts: shuffle(picked)};
}

// ---------- live photos ----------
// After each glimpse, the way the eyes are heading becomes a few words to look for on Commons (live-photos.js); the
// photos that come back are measured, given moods from their words and pixels, and join the pool for the next
// glimpses. Usually towards the strongest leanings (one of the top few, so the words vary), and now and then away
// from them, so the foils come from somewhere new too.
let steering = null;      // the search under way, if any
const leans = [];         // what was looked for (testing)
// The pixels' say in what a photo feels like: a small linear fit (ridge regression) from the measures (light,
// colour, warmth, busyness, uprightness, contrast, highlights, shadows, colourfulness) to each mood and fact. It was
// made once, from the 255 Commons photos the page used to carry with moods and facts tagged by hand, and is kept here
// as numbers: rows are the measures (after a constant), columns Cm Ch Gl Fl Cl Ge, then zoom, night, motion, alive.
const PX = f => [1, f.light, f.sat, f.warm, f.busy, f.vert, f.contrast, f.bright, f.dark, Math.min(1, (f.chroma || 0) * 3)];
const PX_W = [
  [0.787, 0.1395, 0.327, 0.5487, 0.0623, 0.1052, 1.1967, 0.5494, 0.436, 0.1321],
  [0.047, -0.0396, -0.1124, -0.1028, -0.0243, 0.1391, 0.0262, -0.3224, -0.0205, -0.1682],
  [-0.0151, 0.0517, 0.1563, 0.0953, -0.1148, -0.1438, -0.0054, -0.1908, -0.0035, 0.1989],
  [-0.0527, 0.0458, 0.0422, -0.0739, 0.0557, -0.0194, -0.2111, -0.0778, -0.0912, 0.0498],
  [-0.2007, 0.119, -0.1063, -0.0277, 0.2442, 0.1902, -0.3238, -0.1751, -0.1146, 0.1923],
  [-0.0073, -0.0513, -0.0543, -0.2931, 0.3431, 0.4098, -0.4647, -0.0739, -0.2519, 0.0959],
  [-0.0408, 0.0687, 0.2009, 0.0232, -0.2616, 0.0511, 0.047, 0.1145, -0.0028, -0.3029],
  [0.1517, -0.1471, -0.0015, -0.0393, -0.207, -0.029, -0.0347, -0.0921, -0.1243, 0.0242],
  [-0.1354, 0.1137, 0.4125, 0.0137, -0.0051, 0.0984, -0.1095, 0.6696, 0.0934, -0.1982],
  [-0.0676, 0.0392, 0.0517, 0.0515, 0.0691, -0.0058, -0.2036, 0.0564, 0.0552, 0.1631]];
const pxGuess = f => { const x = PX(f); return Array.from({length: 10}, (_, c) => clamp(x.reduce((s, v, i) => s + v * PX_W[i][c], 0), 0, 1)); };
// a live photo's moods and facts: its words where it has them (surer the more of them there are), its pixels for
// the rest
function liveTags(c, f) {
  const px = f && f.contrast !== undefined ? pxGuess(f) : null, w = c.word;
  const mix = (word, conf, guess, dflt) => { const base = guess === null ? dflt : guess; return clamp(word === null ? base : conf * word + (1 - conf) * base, 0, 1); };
  const tags = MOODS.map((_, i) => Math.round(100 * mix(w.moods ? w.moods[i] : null, w.moodConf, px ? px[i] : null, 0.3)) / 100);
  const meta = [0, 1, 2, 3].map(i => Math.round(100 * mix(w.meta[i], w.metaConf[i], px ? px[6 + i] : null, 0.5)) / 100);
  const key = meta[3] > 0.6 ? 'life' : w.made ? 'thing' : meta[1] > 0.6 || tags[2] > 0.7 ? 'light' : w.sky ? 'sky' : 'land';
  return {tags, meta, key};
}
// (the photo, once measured and kept; nothing if it was already here or isn't one to show)
function addLive(c) {
  if (liveBy.has(c.src) || knownTitles.has(c.title)) return Promise.resolve(null);
  return loadUrl(c.thumb).then(im => {
    if (!im || liveBy.has(c.src)) return null;
    const f = measure(im);
    if (!f || f.contrast < 0.05 || f.busy < 0.03) return null;   // too flat to be a photograph of a scene
    small.set(c.src, im); feats.set(c.src, f);
    const t = liveTags(c, f);
    const p = {key: t.key, name: c.name, src: c.src, page: c.page, by: c.by, license: c.license, tags: t.tags, meta: t.meta, live: c.pageid, words: c.word.hits,
      wordMoods: c.word.moods, wordConf: c.word.moodConf};
    LIVE.push(p); liveBy.set(p.src, p); knownTitles.add(c.title);
    return p;
  });
}
// Where the eyes lean is measured in spreads from the middle of all photos: the mean and spread of each part of the
// vibe, over the 255 hand-tagged photos the page used to carry (kept as numbers, like the pixel fit above).
const VSTATS = {
  m: [0.5576, 0.2765, 0.3824, 0.358, 0.36, 0.4627, 0.4094, 0.33, 0.6571, 0.8183, 0.0587, 0.0499, 0.4976, 0.2845, 0.1843, 0.338],
  s: [0.235, 0.2582, 0.2765, 0.2406, 0.2796, 0.2918, 0.1461, 0.1909, 0.3688, 0.2146, 0.1906, 0.1335, 0.342, 0.3107, 0.2727, 0.3961]};
function steerWords(away) {
  const L = window.LivePhotos.LEANS, T = heading(), S = VSTATS;
  let lean;
  if (!T || !S) lean = shuffle(Object.keys(L))[0];
  else {
    const z = i => (T[i] - S.m[i]) / S.s[i], opts = MOODS.map((m, i) => [m, z(i)]);
    ['Zm', 'Nt', 'Mo', 'Lv'].forEach((k, j) => { opts.push([k + 'Hi', z(12 + j)], [k + 'Lo', -z(12 + j)]); });
    opts.sort((a, b) => b[1] - a[1]);
    if (away) lean = shuffle(opts.filter(o => MOODS.includes(o[0])).slice(-3))[0][0];
    else {
      const top = opts.slice(0, 3), wts = top.map(o => Math.exp(1.5 * (o[1] - top[0][1])));
      let u = Math.random() * wts.reduce((a, b) => a + b, 0); lean = top[0][0];
      for (let i = 0; i < top.length; i++) { u -= wts[i]; if (u <= 0) { lean = top[i][0]; break; } }
    }
  }
  return {lean, away: !!away, words: shuffle(L[lean].slice()).slice(0, 4)};
}
// look for the next live photos (r: the glimpse they are for; now: the glimpse still going on, if any, counted in);
// every third one looks away from the leaning
function steer(r, now) {
  if (!window.LivePhotos || steering) return steering;
  if (now) glimpses.push(now);
  let s; try { s = steerWords(r > 0 && r % 3 === 0); } finally { if (now) glimpses.pop(); }
  leans.push(Object.assign({r, got: 0}, s));
  const before = LIVE.length;
  const job = window.LivePhotos.search(s.words, knownTitles).then(cs => Promise.all(cs.map(addLive))).catch(() => {});
  // (a slow photo is not waited for: whatever has arrived after a few seconds is what this search brought)
  steering = Promise.race([job, new Promise(ok => setTimeout(ok, 4500))]).then(() => { leans[leans.length - 1].got = LIVE.length - before; steering = null; });
  return steering;
}

// What a photograph is like, from a tiny copy of it: how light, how colourful, which way its colour leans,
// how warm, how busy (how much changes from pixel to pixel), and how upright (side-to-side change vs up-and-down).
const mc = document.createElement('canvas'); mc.width = 48; mc.height = 32;
const mg = mc.getContext('2d', {willReadFrequently: true});
function measure(im) {
  try {
    mg.drawImage(im, 0, 0, 48, 32);
    const d = mg.getImageData(0, 0, 48, 32).data, n = 48 * 32, lum = new Float32Array(n);
    let L = 0, Sa = 0, hx = 0, hy = 0, warm = 0, cool = 0, gx = 0, gy = 0;
    const hb = Array.from({length: 12}, () => [0, 0, 0, 0]);   // its main colours: twelve slices of the colour wheel
    for (let i = 0; i < n; i++) {
      const r = d[i * 4] / 255, g = d[i * 4 + 1] / 255, b = d[i * 4 + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), c = mx - mn, l = (mx + mn) / 2;
      L += l; Sa += c ? c / (1 - Math.abs(2 * l - 1) || 1) : 0; lum[i] = 0.3 * r + 0.59 * g + 0.11 * b;
      if (c > 0.04) {
        const h = (mx === r ? ((g - b) / c + 6) % 6 : mx === g ? (b - r) / c + 2 : (r - g) / c + 4) * 60;
        hx += Math.cos(h * Math.PI / 180) * c; hy += Math.sin(h * Math.PI / 180) * c;
        if (h < 70 || h > 300) warm += c; else if (h > 120 && h < 260) cool += c;
        if (c > 0.08) { const s = hb[Math.floor(h / 30) % 12], k = c * c; s[0] += k; s[1] += r * 255 * k; s[2] += g * 255 * k; s[3] += b * 255 * k; }   // vivid pixels count most
      }
    }
    for (let y = 0; y < 31; y++) for (let x = 0; x < 47; x++) { const i = y * 48 + x; gx += Math.abs(lum[i + 1] - lum[i]); gy += Math.abs(lum[i + 48] - lum[i]); }
    const cols = hb.filter(s => s[0] / n > 0.0015).sort((a, b) => b[0] - a[0]).slice(0, 3).map(s => ({w: s[0] / n, rgb: [s[1] / s[0], s[2] / s[0], s[3] / s[0]]}));
    // (for working out what an untagged photo feels like: how much light and dark differ, and how much of it is
    // bright and how much deep shadow)
    let lm = 0; for (let i = 0; i < n; i++) lm += lum[i]; lm /= n;
    let lv = 0, br = 0, dk = 0; for (let i = 0; i < n; i++) { lv += (lum[i] - lm) ** 2; if (lum[i] > 0.72) br++; if (lum[i] < 0.18) dk++; }
    return {light: L / n, sat: Sa / n, hue: hx || hy ? (Math.atan2(hy, hx) * 180 / Math.PI + 360) % 360 : null, chroma: Math.hypot(hx, hy) / n,
      warm: warm + cool > 0.5 ? warm / (warm + cool) : 0.5, busy: clamp((gx + gy) / n / 0.12, 0, 1), vert: gx / (gx + gy || 1), cols,
      contrast: Math.sqrt(lv / n), bright: br / n, dark: dk / n};
  } catch (err) { return null; }   // a picture the page may not read: it still counts, just without features
}
// The plain ones: colours say only colour; shapes, dots and lines say only how busy and how upright.
const TILE = {
  shape: {spiky: [0.85, 0.5], lumpy: [0.45, 0.5], wobbly: [0.4, 0.5], boxy: [0.12, 0.5], tall: [0.3, 0.95], wide: [0.3, 0.05]},
  eyes: {one: [0.15, null], three: [0.4, null], stalks: [0.5, 0.8], googly: [0.6, null]},
  line: {noodle: [0.45, 0.3], zigzag: [0.85, 0.4], straight: [0.1, 0.6], spring: [0.9, 0.3]}
};
function tileFeat(p) {
  const none = {light: null, sat: null, hue: null, chroma: 0, warm: null, busy: null, vert: null};
  if (p.key === 'colour') {
    const c = CreatureArt.hsl(CreatureArt.COLOUR[p.name].fill), warm = c.h < 70 || c.h > 300 ? 1 : c.h > 120 && c.h < 260 ? 0 : 0.5;
    // a flat square of colour is much stronger than any photo's colour, so it is turned down to let the photos lead
    const hex = CreatureArt.COLOUR[p.name].fill, rgb = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
    return Object.assign(none, {light: c.l, sat: c.s, hue: c.h, chroma: c.s * 0.2, warm, cols: [{w: 0.03, rgb}]});
  }
  const t = (TILE[p.key] || {})[p.name] || [null, null];
  return Object.assign(none, {busy: t[0], vert: t[1]});
}
// one picture in a rectangle: a photograph, or a colour/shape/dots/line drawn by the creature's own pen
function paint(p, x, y, w, h, zoom = 1) {
  if (p.abstract) art.drawChoice(ctx, p.key, p.name, x, y, w, h, performance.now() / 1000);
  else { const im = ready.get(p.src) || small.get(p.src), c = p.crop; if (im) cover(ctx, im, x, y, w, h, zoom * (c ? c.z : 1), c ? c.fx : 0.5, c ? c.fy : 0.5); }
}

// a picture filling a rectangle; zoomed in, fx/fy say which part of it stays in view (0.5, 0.5 is the middle)
// (where a picture of iw x ih lands when it covers the rectangle: its corner and size on the page)
function coverBox(x, y, w, h, iw, ih, zoom = 1, fx = 0.5, fy = 0.5) {
  const s = Math.max(w / iw, h / ih) * zoom;
  return {x: x + (w - iw * s) * fx, y: y + (h - ih * s) * fy, w: iw * s, h: ih * s};
}
function cover(g, im, x, y, w, h, zoom = 1, fx = 0.5, fy = 0.5) {
  const b = coverBox(x, y, w, h, im.width, im.height, zoom, fx, fy);
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.drawImage(im, b.x, b.y, b.w, b.h);
  g.restore();
}

// ---------- the light where the eyes rest ----------
// Where the eyes (or the pointer) rest on a picture, a soft light gathers on the shape under them. It spreads from
// the spot over whatever is like it and stops at its edges: a flood over a small grid of the picture's own colours,
// where stepping between unlike colours or across an edge costs more, so it fills the petal or the cloud or the
// arch that is being looked at rather than a circle. The shape's outlines catch a faint glint that ripples outward
// from the spot along it, and when the eyes move on the light fades slowly, leaving a trace of where they have been.
// It follows the eyes anywhere alike and stays subtle, so it answers them without drawing them anywhere.
const LOOK = new Map();      // src -> the picture's grid: colours, edges, crossing costs, and the light on it
let CROSS = 22;              // how much harder unlike colours and edges are to cross than plain distance
const gazeAt = {x: 0, y: 0, on: false, t: 0};   // where the eyes are, smoothed (the tracker jitters)
function lookMap(p) {
  if (p.abstract) return null;
  if (LOOK.has(p.src)) return LOOK.get(p.src);
  const im = small.get(p.src) || ready.get(p.src); if (!im) return null;
  let A = null;
  try {
    const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, sc = 150 / Math.max(iw, ih);
    const w = Math.max(8, Math.round(iw * sc)), h = Math.max(8, Math.round(ih * sc)), n = w * h;
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d', {willReadFrequently: true}); g.drawImage(im, 0, 0, w, h);
    const d = g.getImageData(0, 0, w, h).data, col = new Float32Array(n * 3), lum = new Float32Array(n), edge = new Float32Array(n);
    for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) col[i * 3 + k] = d[i * 4 + k] / 255; lum[i] = 0.3 * col[i * 3] + 0.59 * col[i * 3 + 1] + 0.11 * col[i * 3 + 2]; }
    // its outlines: how sharply the light changes (Sobel), scaled so the strongest few percent are 1
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x, L = k => lum[i + k];
      const gx = L(-w + 1) + 2 * L(1) + L(w + 1) - L(-w - 1) - 2 * L(-1) - L(w - 1);
      const gy = L(w - 1) + 2 * L(w) + L(w + 1) - L(-w - 1) - 2 * L(-w) - L(-w + 1);
      edge[i] = Math.hypot(gx, gy);
    }
    const top = Float32Array.from(edge).sort()[Math.floor(n * 0.96)] || 1;
    for (let i = 0; i < n; i++) edge[i] = Math.min(1, edge[i] / top);
    // What it costs to step from each cell to the next one right (cx), down (cy), down-right (cd) and down-left
    // (ce). Only a change of colour beyond the picture's own grain counts (every photo has some from cell to cell:
    // the light should run over a textured petal but stop where the petal meets the sky), and so do strong edges.
    const dif = (i, j) => Math.hypot(col[i * 3] - col[j * 3], col[i * 3 + 1] - col[j * 3 + 1], col[i * 3 + 2] - col[j * 3 + 2]);
    const grain = []; for (let i = 0; i < n - 1; i += 3) if ((i + 1) % w) grain.push(dif(i, i + 1));
    grain.sort((a, b) => a - b);
    const floor = grain[Math.floor(grain.length * 0.6)] || 0;
    const step = (i, j, len) => len * (1 + CROSS * Math.max(0, dif(i, j) - floor) + 3 * Math.max(0, (edge[i] + edge[j]) / 2 - 0.35));
    const cx = new Float32Array(n), cy = new Float32Array(n), cd = new Float32Array(n), ce = new Float32Array(n);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      cx[i] = x < w - 1 ? step(i, i + 1, 1) : Infinity;
      cy[i] = y < h - 1 ? step(i, i + w, 1) : Infinity;
      cd[i] = x < w - 1 && y < h - 1 ? step(i, i + w + 1, Math.SQRT2) : Infinity;
      ce[i] = x > 0 && y < h - 1 ? step(i, i + w - 1, Math.SQRT2) : Infinity;
    }
    A = {w, h, iw, ih, col, edge, cx, cy, cd, ce, R: Math.round(0.4 * Math.min(w, h)), D: new Float32Array(n).fill(1e3), M: new Float32Array(n),
      took: new Float32Array(n), seed: -1, win: null, live: false, rest: 0, box: null, rect: null};
  } catch (err) { A = null; }   // (a picture the page may not read gets no light)
  LOOK.set(p.src, A);
  return A;
}
// how far each cell near the spot is from it, the cheapest way round (a geodesic distance: two sweeps each way
// over a window around the spot, which is as far as the light can reach)
function spread(A, s) {
  const {w, h, D, cx, cy, cd, ce, R} = A, sx = s % w, sy = (s - sx) / w;
  const x0 = Math.max(0, sx - R), x1 = Math.min(w - 1, sx + R), y0 = Math.max(0, sy - R), y1 = Math.min(h - 1, sy + R);
  for (let y = y0; y <= y1; y++) D.fill(1e3, y * w + x0, y * w + x1 + 1);
  D[s] = 0;
  for (let pass = 0; pass < 2; pass++) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * w + x; let v = D[i];
      if (x > x0) v = Math.min(v, D[i - 1] + cx[i - 1]);
      if (y > y0) { v = Math.min(v, D[i - w] + cy[i - w]); if (x > x0) v = Math.min(v, D[i - w - 1] + cd[i - w - 1]); if (x < x1) v = Math.min(v, D[i - w + 1] + ce[i - w + 1]); }
      D[i] = v;
    }
    for (let y = y1; y >= y0; y--) for (let x = x1; x >= x0; x--) {
      const i = y * w + x; let v = D[i];
      if (x < x1) v = Math.min(v, D[i + 1] + cx[i]);
      if (y < y1) { v = Math.min(v, D[i + w] + cy[i]); if (x < x1) v = Math.min(v, D[i + w + 1] + cd[i]); if (x > x0) v = Math.min(v, D[i + w - 1] + ce[i]); }
      D[i] = v;
    }
  }
  A.seed = s; A.win = [x0, x1, y0, y1];
}
// the light on one picture, this frame: towards the shape round the spot (seed < 0: nowhere), quickly where it
// grows and slowly where it fades; then drawn over the picture where it was painted
function lookDraw(A, seed, dt, t, box, rect, alpha, g = ctx) {
  if (seed >= 0 && seed !== A.seed) spread(A, seed);
  // the longer the eyes stay on the picture, the further the light runs along the shape (from a third of the way)
  A.rest = seed >= 0 ? A.rest + dt : 0;
  A.box = box; A.rect = rect;
  if (seed < 0 && !A.live) return;
  const {w, h, D, M, R, col, edge, took} = A, up = 1 - Math.exp(-dt * 5), down = 1 - Math.exp(-dt * 0.7);
  const reach = R * (0.35 + 0.65 * smooth(Math.min(1, A.rest / 1.6)));
  const [x0, x1, y0, y1] = seed >= 0 && A.win ? A.win : [1, 0, 1, 0];
  if (!A.lift) {
    for (const k of ['lift', 'glint', 'shade']) { const c = document.createElement('canvas'); c.width = w; c.height = h; const cg = c.getContext('2d'); A[k] = {c, g: cg, img: cg.createImageData(w, h)}; }
  }
  const L = A.lift.img.data, E = A.glint.img.data, S = A.shade.img.data, lit = A.most || 0;
  let most = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    let T = 0;
    if (x >= x0 && x <= x1 && y >= y0 && y <= y1) { T = Math.max(0, 1 - D[i] / reach); T = T * T * (3 - 2 * T); }
    const m = M[i] += (T - M[i]) * (T > M[i] ? up : down);
    if (m > most) most = m;
    // what the light has gathered here while the eyes were on it (the motes that fly in afterwards come from these)
    if (seed >= 0 && m > 0.15) took[i] += m * dt;
    const j = i * 4;
    // the shape's own colour, a little brighter, laid softly over it (lifts and deepens it without washing it out)
    L[j] = Math.min(255, col[i * 3] * 290 + 18); L[j + 1] = Math.min(255, col[i * 3 + 1] * 290 + 18); L[j + 2] = Math.min(255, col[i * 3 + 2] * 290 + 18);
    L[j + 3] = m * 150;
    // and a glint on its outlines, rippling outward from the spot
    const rip = 0.6 + 0.4 * Math.sin(t * 3.2 - Math.min(D[i], 2 * R) * 0.5);
    E[j] = 255; E[j + 1] = 244; E[j + 2] = 226; E[j + 3] = Math.min(255, m * Math.pow(edge[i], 1.3) * rip * 230);
    // and the rest of this picture a shade dimmer while the eyes are on it, so the shape is lit by contrast too
    // (a bright shape can't be made any brighter)
    S[j] = 26; S[j + 1] = 22; S[j + 2] = 34; S[j + 3] = lit * (1 - m) * 62;
  }
  A.live = most > 0.004; A.most = most;
  A.lift.g.putImageData(A.lift.img, 0, 0); A.glint.g.putImageData(A.glint.img, 0, 0); A.shade.g.putImageData(A.shade.img, 0, 0);
  g.save();
  g.beginPath(); g.rect(rect.x, rect.y, rect.w, rect.h); g.clip();
  g.globalAlpha = alpha; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.globalCompositeOperation = 'source-over'; g.drawImage(A.shade.c, box.x, box.y, box.w, box.h);
  g.globalCompositeOperation = 'soft-light'; g.drawImage(A.lift.c, box.x, box.y, box.w, box.h);
  g.globalCompositeOperation = 'screen'; g.drawImage(A.glint.c, box.x, box.y, box.w, box.h);
  g.restore();
}
// n of the pixels the light gathered on one picture, more of them from where it stayed longer, each where it sits
// on the screen now (0..1) and in its own colour
function gathered(A, n) {
  if (!A || !A.box || n <= 0) return [];
  const {w, h, took, col, box, rect} = A, idx = [], cum = [];
  let tot = 0;
  for (let i = 0; i < took.length; i++) if (took[i] > 0) { tot += Math.sqrt(took[i]); idx.push(i); cum.push(tot); }
  const out = [];
  for (let tries = 0; tot > 0 && out.length < n && tries < n * 4; tries++) {
    const r = Math.random() * tot; let lo = 0, hi = cum.length - 1;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (cum[mid] < r) lo = mid + 1; else hi = mid; }
    const i = idx[lo], gx = i % w, gy = (i - gx) / w;
    const x = box.x + (gx + Math.random()) / w * box.w, y = box.y + (gy + Math.random()) / h * box.h;
    if (x < rect.x || x > rect.x + rect.w || y < rect.y || y > rect.y + rect.h) continue;   // (cropped off)
    out.push({x: x / W, y: y / H, rgb: [col[i * 3] * 255, col[i * 3 + 1] * 255, col[i * 3 + 2] * 255]});
  }
  return out;
}
let lookLast = 0;
// the four pictures' light this frame (from paint's own placing of them), the eyes' spot only on the one they are on
function lookFrame(now, zoomOf, inset, alpha, follow) {
  const dt = Math.min(0.1, (now - (lookLast || now)) / 1000); lookLast = now;
  if (follow && ptr.in) {
    const k = 1 - Math.exp(-dt / (mode === 'gaze' ? 0.22 : 0.05));
    if (!gazeAt.on) { gazeAt.x = ptr.x; gazeAt.y = ptr.y; gazeAt.on = true; } else { gazeAt.x += (ptr.x - gazeAt.x) * k; gazeAt.y += (ptr.y - gazeAt.y) * k; }
  } else gazeAt.on = false;
  const on = gazeAt.on ? quadOf(gazeAt.x, gazeAt.y) : -1;
  for (let q = 0; q < 4; q++) {
    const p = plan[round].opts[show.layout[q]], A = lookMap(p); if (!A) continue;
    const r = quadRect(q), rect = {x: r.x + inset, y: r.y + inset, w: r.w - 2 * inset, h: r.h - 2 * inset}, c = p.crop;
    const box = coverBox(rect.x, rect.y, rect.w, rect.h, A.iw, A.ih, zoomOf * (c ? c.z : 1), c ? c.fx : 0.5, c ? c.fy : 0.5);
    let seed = -1;
    if (q === on) {
      const gx = Math.floor((gazeAt.x - box.x) / box.w * A.w), gy = Math.floor((gazeAt.y - box.y) / box.h * A.h);
      if (gx >= 0 && gx < A.w && gy >= 0 && gy < A.h) seed = gy * A.w + gx;
    }
    if (q === on || q === melt.q) liquify(q, ready.get(p.src) || small.get(p.src), box, rect, dt, now / 1000, alpha, q === on);
    lookDraw(A, seed, dt, now / 1000, box, rect, alpha);
  }
}

// ---------- the picture giving a little under the eyes ----------
// Where the eyes (or the pointer) are, the picture is faintly liquid: a slow ripple rings out from the spot, and
// moving drags the pixels along a little, like a thumb through wet paint, and they flow back once it stops. A small
// disc of the picture is redrawn pixel by pixel through that warp; the warp is nothing at the disc's edge, so it
// meets the rest of the picture unseen.
const melt = {q: -1, k: 0, x: 0, y: 0, px: 0, py: 0, sx: 0, sy: 0, src: null, out: null};
let MELT = 1;   // how strong
window.drawnMelt = v => { MELT = v; };   // (for trying it out)
function liquify(q, im, box, rect, dt, t, alpha, here, g = ctx, scale = dpr) {
  const dpr = scale;
  const m = melt;
  if (here) {
    if (m.q !== q) { m.q = q; m.k = 0; m.sx = m.sy = 0; m.px = gazeAt.x; m.py = gazeAt.y; }
    const vx = (gazeAt.x - m.px) / Math.max(dt, 1e-3), vy = (gazeAt.y - m.py) / Math.max(dt, 1e-3);
    m.px = m.x = gazeAt.x; m.py = m.y = gazeAt.y;
    let tx = vx * 0.03, ty = vy * 0.03; const tl = Math.hypot(tx, ty); if (tl > 6) { tx *= 6 / tl; ty *= 6 / tl; }
    const e = 1 - Math.exp(-dt * 4); m.sx += (tx - m.sx) * e; m.sy += (ty - m.sy) * e;
  } else { const e = 1 - Math.exp(-dt * 3); m.sx -= m.sx * e; m.sy -= m.sy * e; }
  m.k += ((here ? 1 : 0) - m.k) * (1 - Math.exp(-dt * (here ? 2.5 : 3)));
  if (!here && m.k < 0.01) { m.q = -1; return; }
  if (!im) return;
  const R = Math.min(70, 0.15 * Math.min(rect.w, rect.h)), pd = Math.ceil(8 * dpr), S = Math.ceil(2 * R * dpr), SS = S + 2 * pd;
  const x0 = Math.floor((m.x - R) * dpr), y0 = Math.floor((m.y - R) * dpr);   // (whole device pixels, so nothing is resampled)
  if (!m.src || m.src.c.width !== SS) {
    for (const [k, n] of [['src', SS], ['out', S]]) { const c = document.createElement('canvas'); c.width = c.height = n; m[k] = {c, g: c.getContext('2d', {willReadFrequently: true})}; }
    m.img = m.out.g.createImageData(S, S);
  }
  // the picture under the disc (and a margin round it to pull from), exactly as it lies on the page
  const sg = m.src.g;
  sg.setTransform(1, 0, 0, 1, 0, 0); sg.clearRect(0, 0, SS, SS);
  sg.setTransform(dpr, 0, 0, dpr, -(x0 - pd), -(y0 - pd)); sg.imageSmoothingQuality = g.imageSmoothingQuality;
  sg.drawImage(im, box.x, box.y, box.w, box.h);
  const src = sg.getImageData(0, 0, SS, SS).data, out = m.img.data, cxd = m.x * dpr - x0, cyd = m.y * dpr - y0, R2 = R * R;
  const k = m.k * MELT, sx = m.sx * dpr, sy = m.sy * dpr;
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const o = (j * S + i) * 4, ux = (i + 0.5 - cxd) / dpr, uy = (j + 0.5 - cyd) / dpr, r2 = ux * ux + uy * uy;
    if (r2 >= R2) { out[o + 3] = 0; continue; }
    const f = (1 - r2 / R2) ** 2, r = Math.sqrt(r2) || 1, rip = 0.9 * Math.sin(r * 0.11 - t * 2.4) * f * dpr;
    // where this pixel's colour is drawn from: back along the drag, and in or out with the ripple
    let px = i + pd - k * (f * sx + rip * ux / r), py = j + pd - k * (f * sy + rip * uy / r);
    px = Math.max(0, Math.min(SS - 1.001, px)); py = Math.max(0, Math.min(SS - 1.001, py));
    const ix = px | 0, iy = py | 0, fx = px - ix, fy = py - iy, a = (iy * SS + ix) * 4, b = a + SS * 4;
    for (let c = 0; c < 4; c++) {
      const top = src[a + c] + (src[a + 4 + c] - src[a + c]) * fx, bot = src[b + c] + (src[b + 4 + c] - src[b + c]) * fx;
      out[o + c] = top + (bot - top) * fy;
    }
  }
  m.out.g.putImageData(m.img, 0, 0);
  g.save(); g.beginPath(); g.rect(rect.x, rect.y, rect.w, rect.h); g.clip();
  g.globalAlpha = alpha; g.drawImage(m.out.c, x0 / dpr, y0 / dpr, S / dpr, S / dpr);
  g.restore();
}

// ---------- the creature: creature-art.js turns each pick into a part of it and draws it as a doodle ----------
const VEIL = 0.3;   // a light veil while it is still being drawn, so it can be seen growing
function world(now, veil, finish = 0) {
  art.draw(ctx, W, H, now / 1000, finish);
  if (veil > 0) { ctx.fillStyle = `rgba(${BGRGB},${veil})`; ctx.fillRect(0, 0, W, H); }
}

// ---------- rounds ----------
function quadRect(q) { return {x: (q % 2) * W / 2, y: (q > 1 ? 1 : 0) * H / 2, w: W / 2, h: H / 2}; }
function quadOf(x, y) {
  if (Math.hypot(x - W / 2, y - H / 2) < DEAD * Math.min(W, H) * 2) return -1;   // the centre belongs to no one
  return (x < W / 2 ? 0 : 1) + (y < H / 2 ? 0 : 2);
}
// One glimpse: the four pictures stay up for the same time whatever happens. Kept for each quarter: how long the
// eyes were on it and how often they came back to it; for the glimpse: which quarter they went to first and how
// soon, how often they jumped between quarters, and how far out towards the edges they wandered.
function startShow(now) {
  show = {born: now, layout: shuffle([0, 1, 2, 3]), cur: -1, lastQ: -1, dwell: [0, 0, 0, 0], visits: [0, 0, 0, 0], firstQ: -1, firstAt: 0,
    switches: 0, edge: 0, seen: 0};
  remember(plan[round].opts);
  // (each picture starts unlit, even one seen before as a close-up)
  for (const p of plan[round].opts) { const A = lookMap(p); if (A) { A.M.fill(0); A.took.fill(0); A.seed = -1; A.live = false; A.most = 0; A.rest = 0; } }
  melt.q = -1; melt.k = 0;
  setPhase('show');
}
// the glimpse as it stands (all of it, at the end)
function snapshot() {
  const s = show;
  return {items: [0, 1, 2, 3].map(q => plan[round].opts[s.layout[q]]), dwell: s.dwell.slice(), visits: s.visits.slice(),
    firstQ: s.firstQ, firstAt: s.firstAt, switches: s.switches, edge: s.seen ? s.edge / s.seen : 0, seen: s.seen};
}
function endShow(now) {
  glimpses.push(snapshot());
  chime(round);
  takeIn();
  // the next four are picked straight away, so their full-size pictures can come while this one fades (from the
  // live photos that have arrived: any still on their way join the glimpse after)
  if (round < GLIMPSES - 1) ensureGlimpse(round + 1, Infinity);
  setPhase('fade');
}
// The light takes in the glimpse that just ended: each quarter's own colours, by how much the eyes stayed there,
// and leans a little towards the reading so far (more so as the run goes on).
// The motes are the pixels the light gathered while the eyes were on them: more from the pictures they stayed on
// longest, and within each, more from where they lingered. (If nothing was gathered, as with no eyes or mouse at
// all, each picture gives motes of its main colours instead; an abstract picture the eyes stayed on does too.)
const MOTES = 96;
function takeIn() {
  if (!art.learn) return;
  const g = glimpses[glimpses.length - 1], a = g.seen > 0.3 ? shares(g) : [0.25, 0.25, 0.25, 0.25];
  const maps = g.items.map(it => LOOK.get(it.src) || null);
  const held = maps.map(A => { let s = 0; if (A) for (const v of A.took) s += v; return s; }), all = held.reduce((s, v) => s + v, 0);
  // (shared out by how long the eyes stayed on each, not by how big the lit shapes were)
  const by = [0, 1, 2, 3].map(q => held[q] > 0.03 ? a[q] + 0.02 : 0), byAll = by.reduce((s, v) => s + v, 0) || 1;
  const quads = [0, 1, 2, 3].map(q => {
    const it = g.items[q], r = quadRect(q), f = feats.get(it.src) || {};
    let pts;
    if (all > 0.2) {
      if (maps[q]) pts = by[q] ? gathered(maps[q], Math.max(6, Math.round(MOTES * by[q] / byAll))) : [];
      else if (a[q] < 0.15) pts = [];
    }
    return {x: r.x / W, y: r.y / H, w: r.w / W, h: r.h / H, share: a[q], cols: (f.cols || []).map(c => ({rgb: c.rgb, w: c.w})), pts};
  });
  let design = null;
  try { design = withSeed(1234567, () => designFor(tidyProfile(readProfile()), LINK_V)); } catch (err) {}
  const n = glimpses.length / GLIMPSES;
  art.learn({t: performance.now() / 1000, quads, design, amount: 0.12 + 0.36 * n, colour: 0.35 + 0.5 * n});
}
function tickRounds(now, dt) {
  const age = now - phaseAt;
  if (phase === 'center') {
    // wait until the eyes are back in the middle, so no picture starts closer to them than another
    const near = ptr.in && Math.hypot(ptr.x - W / 2, ptr.y - H / 2) < 0.2 * Math.min(W, H);
    if (near) { if (!calib.nearSince) calib.nearSince = now; } else calib.nearSince = 0;
    const settled = calib.nearSince && now - calib.nearSince > 300;
    // (and until the light has breathed out what it took in from the last one)
    if (age > (art.learn ? 1150 : 700) && ensureGlimpse(round, age) && roundReady(round, age) && (settled || age > 2600)) startShow(now);
  } else if (phase === 'show') {
    if (place.bad) { phaseAt += dt * 1000; show.born += dt * 1000; show.cur = -1; return; }   // paused until the face is back
    if (age > GLIMPSE) { endShow(now); return; }
    // live photos for the next glimpse, looked for from the way the eyes lean so far (this glimpse included, as far
    // as it has gone), early enough to have arrived when it ends
    if (!show.steered && age > 1200 && round < GLIMPSES - 1) { show.steered = true; steer(round + 1, snapshot()); }
    if (age < 150 || !ptr.in) { show.cur = -1; return; }
    const q = quadOf(ptr.x, ptr.y);
    if (q !== show.cur) {
      show.cur = q;
      if (q >= 0) { show.visits[q]++; if (show.lastQ >= 0 && show.lastQ !== q) show.switches++; show.lastQ = q; }
    }
    if (q >= 0) {
      const r = quadRect(q);
      show.dwell[q] += dt; show.seen += dt;
      show.edge += Math.min(1, Math.hypot((ptr.x - r.x - r.w / 2) / (r.w / 2), (ptr.y - r.y - r.h / 2) / (r.h / 2)) / Math.SQRT2) * dt;
      if (show.firstQ < 0) { show.firstQ = q; show.firstAt = now - show.born; }
    }
  } else if (phase === 'fade') {
    // the last glimpse waits for its colours to reach the light before it opens
    if (age > (round === GLIMPSES - 1 && art.learn ? 1150 : 700)) {
      round++; calib.nearSince = 0; art.grow(round / GLIMPSES);
      if (round < GLIMPSES) setPhase('center'); else startReveal();
    }
  }
}

// ---------- reading the eyes ----------
// Every leaning is measured against the whole set of pictures, not just the ones shown: the shown ones were already
// picked to follow the eyes, so the path the run took is itself part of the answer. Attention comes from shares()
// (time, plus the first glance), later glimpses counting for more. Glimpses the eyes mostly missed are left out.
const rgbHsl = ([r, g, b]) => {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  if (!d) return {h: 0, s: 0, l};
  const s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn), h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return {h: h * 60, s, l};
};
function readProfile() {
  const A = attended(), used = glimpses.filter(g => g.seen > 0.3);
  let firstT = 0, firstN = 0, agree = 0, sw = 0, secs = 0, edge = 0;
  for (const g of used) {
    if (g.firstQ >= 0) { firstT += g.firstAt; firstN++; if (g.dwell.indexOf(Math.max(...g.dwell)) === g.firstQ) agree++; }
    sw += g.switches; secs += g.seen; edge += g.edge * g.seen;
  }
  // a leaning: what the eyes favoured against the whole set (the path the run took), and against what they were
  // actually offered (so a run that drifted somewhere by chance, with eyes that didn't care, stays mild)
  const leanOf = (val, K, base) => {
    let num = 0, den = 0, sh = 0, sd = 0;
    for (const {it, a, w} of A) { const x = val(it); if (x === null || x === undefined) continue; num += a * w * x; den += a * w; sh += 0.25 * w * x; sd += 0.25 * w; }
    if (den < 0.01) return 0.5;
    const m = num / den;
    return clamp(0.5 + K * (0.6 * (m - base) + 0.8 * (m - sh / sd)), 0, 1);
  };
  const lean = (k, K) => leanOf(it => { const f = feats.get(it.src); return f ? f[k] : null; }, K, BASE[k]);
  const p = {L: lean('light', 2.4), Sa: lean('sat', 2), Wm: lean('warm', 1.8), Bu: lean('busy', 2.4), Ve: lean('vert', 2.8)};
  const total = A.reduce((s, x) => s + x.a * x.w, 0) || 1;
  for (const k of ['Al', 'Pl', 'Mk', 'Ab']) {
    const share = A.filter(x => KIND[x.it.key] === k).reduce((s, x) => s + x.a * x.w, 0) / total;
    p[k] = A.length ? clamp(0.5 + (share - KIND_SHARE[k]) * 2, 0, 1) : 0.5;
  }
  // (plain pictures only come up when Commons is short of photos: with none offered, no leaning either way)
  if (!A.some(x => x.it.abstract)) p.Ab = 0.5;
  // the moods: calm, charged, glowing, flowing, clustered, geometric
  MOODS.forEach((m, i) => { p[m] = leanOf(it => tagsOf(it)[i], 1.8, BASE[m]); });
  // its colours: the main colours of the pictures the eyes stayed with, gathered round the wheel, the strongest few
  // kept as they are (not averaged into a colour nobody looked at). Colours every picture has (blue sky, brown
  // ground) count for less than the ones that made these pictures different.
  const bins = Array.from({length: 24}, () => [0, 0, 0, 0]);
  const binOf = rgb => Math.floor(rgbHsl(rgb).h / 15) % 24;
  for (const {it, a, w} of A) { const f = feats.get(it.src); if (!f || !f.cols) continue;
    for (const c of f.cols) { const b = bins[binOf(c.rgb)], ww = a * w * c.w; b[0] += ww; b[1] += c.rgb[0] * ww; b[2] += c.rgb[1] * ww; b[3] += c.rgb[2] * ww; } }
  const sa = bins.reduce((s, b) => s + b[0], 0) || 1;
  const own = bins.map((b, i) => { const x = b[0] / sa; return x / Math.sqrt(COMMON[i] + 0.03); });
  const peaks = own.map((x, i) => ({i, w: x + 0.5 * (own[(i + 23) % 24] + own[(i + 1) % 24])})).sort((x, y) => y.w - x.w), pal = [];
  for (const pk of peaks) {
    if (pal.length >= 4 || pk.w <= 0 || (pal.length && pk.w < pal[0].w * 0.15)) break;
    if (pal.some(q => Math.min(Math.abs(q.i - pk.i), 24 - Math.abs(q.i - pk.i)) < 2)) continue;
    let Wt = 0, R = 0, G = 0, B = 0; for (const j of [pk.i - 1, pk.i, pk.i + 1]) { const b = bins[(j + 24) % 24]; Wt += b[0]; R += b[1]; G += b[2]; B += b[3]; }
    pal.push({i: pk.i, w: pk.w, rgb: [R / Wt, G / Wt, B / Wt]});
  }
  p.palette = pal.map(c => Object.assign(rgbHsl(c.rgb), {w: c.w / pal[0].w}));
  p.hue = pal.length ? p.palette[0].h : null;
  p.Rs = secs ? clamp((sw / secs - 0.25) / 1.0, 0, 1) : 0.5;
  p.Ed = secs ? clamp((edge / secs - 0.3) / 0.4, 0, 1) : 0.5;
  p.Qk = firstN ? clamp(1 - (firstT / firstN - 250) / 1000, 0, 1) : 0.5;
  p.Ag = firstN ? clamp((agree / firstN - 0.3) / 0.6, 0, 1) : 0.5;
  // (links v=3) lingering on one picture of the four or sharing the time over all of them, and coming back to them
  p.Fx = used.length ? FIX_K(habitSoFar(fixation)) : 0.5;
  p.Rt = used.length ? clamp(habitSoFar(returning) / 0.6, 0, 1) : 0.5;
  // (links v=4) drawn to close-ups or to vast views, to night or day, to things moving or still, to living things
  ['Zm', 'Nt', 'Mo', 'Lv'].forEach((k, i) => { p[k] = leanOf(it => { const m = metaOf(it); return m ? m[i] : null; }, 1.8, BASE[k]); });
  return p;
}
// What "the whole set" is, for the reading: the average of each measure, mood and fact, how often each kind of
// thing came up, and how much of each colour (in 24 slices of the wheel) there was, over the photos and plain
// pictures the page used to carry. Kept as numbers, so results are read the same way they always were.
const BASE = {light: 0.4168, sat: 0.3449, warm: 0.6421, busy: 0.8006, vert: 0.448, Cm: 0.5514, Ch: 0.2825, Gl: 0.3591, Fl: 0.3437, Cl: 0.3385,
  Ge: 0.4566, Zm: 0.5, Nt: 0.2833, Mo: 0.1808, Lv: 0.3364};
const KIND_SHARE = {Al: 0.2832, Pl: 0.3951, Mk: 0.2343, Ab: 0.0874};
const COMMON = [0.0578, 0.1926, 0.1687, 0.06, 0.0746, 0.0446, 0.011, 0, 0.0061, 0.0033, 0.0019, 0.0033, 0.0096, 0.1289, 0.1448, 0.0089, 0.0032,
  0.0018, 0.0026, 0.0065, 0.0041, 0.007, 0.0117, 0.0469];

// ---------- a result as a link ----------
// Everything a result is made from fits in the address: the reading (each leaning as a whole percent), its colours,
// the dice it was made with (a seed), and which photos were shown (for the credits). Opening the link makes the
// same piece and the same sound again, with nothing recorded anywhere: it is all in the link itself, after the #.
//   #v=2&seed=…&p=L40.Sa34.…&c=hue.sat.light.weight~…&ph=photo numbers in base 36
// v=1 links (before the facets, streaks and haze, and the wider colours) still open, designed the v=1 way. New photos
// only ever go on the end of ALL, so the photo numbers in old links still point at the same photos.
// v=3 links add Fx (lingering) and Rt (returning), and a wider range of sounds; v=4 adds Zm (close-up or vast), Nt
// (night), Mo (motion) and Lv (living things). Older links read the newer ones as 0.5 and keep their older sound and
// light.
const PK = ['L', 'Sa', 'Wm', 'Bu', 'Ve', 'Al', 'Pl', 'Mk', 'Ab', 'Cm', 'Ch', 'Gl', 'Fl', 'Cl', 'Ge', 'Rs', 'Ed', 'Qk', 'Ag', 'Fx', 'Rt', 'Zm', 'Nt', 'Mo', 'Lv'];
let resultSeed = 0, resultV = LINK_V, sharedPhotos = null, resultDesign = null;
const resultNumber = () => '#' + resultSeed;
const pct = x => Math.round(clamp(+x || 0, 0, 1) * 100) / 100;
function tidyProfile(p) {   // the reading at the precision a link keeps, so the first showing and every reopening match
  const q = {};
  for (const k of PK) q[k] = p[k] === undefined ? 0.5 : pct(p[k]);
  q.palette = (p.palette || []).slice(0, 4).map(c => ({h: Math.round(c.h) % 360, s: pct(c.s), l: pct(c.l), w: pct(c.w)}));
  q.hue = q.palette.length ? q.palette[0].h : null;
  return q;
}
// a seeded stand-in for Math.random while a result is designed, so the same seed gives the same choices
function withSeed(seed, fn) {
  let a = seed >>> 0;
  const rnd = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const keep = Math.random; Math.random = rnd;
  try { return fn(); } finally { Math.random = keep; }
}
function shownPhotos() {
  if (sharedPhotos) return sharedPhotos;
  const seen = new Map();
  for (const r of plan) if (r) for (const o of r.opts) if (!o.abstract && !seen.has(o.src)) { const q = findPhoto(o.src); if (q) seen.set(o.src, q); }
  return [...seen.values()];
}
// How much each photo shaped the result: its part of all the looking the reading was made from (later glimpses
// counting for more, as they do in the reading; a close-up counts for the photo it was cut from). The plain pictures'
// part comes back too. A result opened from a link brings these with it (in its photo list); links made before had
// none, so their photos come back in the order they were shown, with no parts.
function shaped() {
  if (sharedPhotos) {
    const known = sharedPhotos.some(p => p.w !== undefined);
    return {photos: sharedPhotos.map(p => ({p, w: known ? p.w || 0 : null})), plain: known ? Math.max(0, 1 - sharedPhotos.reduce((s, p) => s + (p.w || 0), 0)) : null};
  }
  const by = new Map(); let total = 0, plain = 0;
  for (const {it, a, w} of attended()) { total += a * w; if (it.abstract) plain += a * w; else by.set(it.src, (by.get(it.src) || 0) + a * w); }
  const photos = shownPhotos().map(p => ({p, w: total ? (by.get(p.src) || 0) / total : 0}));
  photos.sort((x, y) => y.w - x.w);
  return {photos, plain: total ? plain / total : 0};
}
function resultLink() {
  const p = profile;
  const parts = ['v=' + resultV, 'seed=' + resultSeed.toString(36),
    'p=' + PK.map(k => k + Math.round(p[k] * 100)).join('.'),
    'c=' + p.palette.map(c => [c.h, Math.round(c.s * 100), Math.round(c.l * 100), Math.round(c.w * 100)].join('.')).join('~'),
    // (a live photo by its Commons page number, after a _, the ones that counted most first, each with how much it
    // counted after a ~, in whole percent, when that is at least 1)
    'ph=' + shaped().photos.filter(x => x.p.live).map(({p, w}) => '_' + p.live.toString(36) + (w >= 0.005 ? '~' + Math.round(w * 100) : '')).join('.')];
  return location.origin + location.pathname + '#' + parts.join('&');
}
function readLink(hash) {
  const q = Object.fromEntries(hash.replace(/^#/, '').split('&').map(s => { const i = s.indexOf('='); return i < 0 ? [s, ''] : [s.slice(0, i), decodeURIComponent(s.slice(i + 1))]; }));
  const ver = +q.v;
  if (!(ver >= 1 && ver <= LINK_V) || !q.p) return null;
  const p = {};
  for (const bit of q.p.split('.')) { const m = /^([A-Za-z]+?)(\d{1,3})$/.exec(bit); if (m && PK.includes(m[1])) p[m[1]] = clamp(+m[2] / 100, 0, 1); }
  for (const k of PK) if (p[k] === undefined) p[k] = 0.5;
  p.palette = (q.c || '').split('~').filter(Boolean).slice(0, 4).map(s => { const [h, sa, l, w] = s.split('.').map(Number); return {h: ((h % 360) + 360) % 360, s: clamp(sa / 100, 0, 1), l: clamp(l / 100, 0, 1), w: clamp(w / 100, 0, 1)}; })
    .filter(c => [c.h, c.s, c.l, c.w].every(isFinite));
  p.hue = p.palette.length ? p.palette[0].h : null;
  // (photos only by number for now: their names and credits are asked of Commons once the result is open. A number
  // after a _ is a Commons page; one without is a place in the page's old list of photos, in links made before)
  // (and, in links made since, how much each counted, after a ~)
  const ws = new Map();
  for (const s of (q.ph || '').split('.').filter(Boolean)) {
    const [n, w] = s.split('~'), id = n[0] === '_' ? parseInt(n.slice(1), 36) : OLD_PHOTOS[parseInt(n, 36)];
    if (id > 0 && !ws.has(id)) ws.set(id, w !== undefined && isFinite(+w) ? clamp(+w / 100, 0, 1) : undefined);
  }
  const photos = [...ws].map(([id, w]) => ({live: id, w, name: 'Wikimedia Commons photo ' + id, page: 'https://commons.wikimedia.org/?curid=' + id, by: '', license: ''}));
  return {p, seed: parseInt(q.seed || '0', 36) >>> 0, photos, ver};
}
// opened from a link: straight to that result, no camera, no rounds
function openShared(r) {
  sharedPhotos = r.photos;
  const ids = r.photos.filter(p => p.live && !p.src).map(p => p.live);
  if (ids.length && window.LivePhotos) window.LivePhotos.credits(ids).then(got => {
    for (const p of r.photos) { const c = p.live && got.get(p.live); if (c) Object.assign(p, {name: c.name, page: c.page, by: c.by, license: c.license, src: c.src}); }
    const box = el('credits'); if (box && box.classList.contains('on')) showCredits(true);
  });
  el('intro').style.display = 'none';
  el('again').textContent = 'Make your own';
  startReveal(r);
}
addEventListener('hashchange', () => { if (/[#&]v=\d/.test(location.hash) && (phase !== 'reveal' || location.href !== resultLink())) location.reload(); });

// ---------- reveal ----------
// The creature is left on the page to live its own life; the eyes are done, so the tracker is paused, and the
// only other things on screen are ordinary buttons to keep it or start again.
function startReveal(shared) {
  // the reading happens here, all at once, and the egg opens. A result opened from a link brings its reading and
  // its dice with it instead, so it comes out exactly the same.
  profile = shared ? shared.p : tidyProfile(readProfile());
  // the seed is also the result's number (#4820117): the same every time its link is opened. Up to seven digits
  // for new results; links made before numbers existed keep their longer seeds, and so their longer numbers.
  resultSeed = shared ? shared.seed : 1 + Math.floor(Math.random() * 9999999);
  resultV = shared ? shared.ver : LINK_V;
  art.setTempo(0.7 + 0.7 * profile.Qk);   // eyes quick to land make a quick creature
  // no name for the piece or its sound, only its number, in the corner like a catalogue number
  withSeed(resultSeed, () => { const D = designFor(profile, resultV); D.title = resultNumber(); art.hatch(D); resultDesign = D; });
  document.title = 'Drawn ' + resultNumber();
  if (!shared) try { history.replaceState(null, '', resultLink()); } catch (err) {}   // the address is now this result's link
  setPhase('reveal');
  el('reveal').classList.add('on');
  setTimeout(() => el('reveal').classList.add('show'), 6200);
  if (mode === 'gaze') { setCamera(false); try { window.webgazer.pause(); } catch (err) {} }
  // and a sound from the same reading, to play on the keyboard
  // (its own dice, from the same seed, so a link brings back the same sound; older links keep the older sounds)
  if (window.VibeSynth) { patch = withSeed(resultSeed ^ 0x5bd1e995, () => VibeSynth.design(profile, resultV)); playHint(); }
}
// start over with a new creature, straight from the centre dot (the eyes are already learned)
function again() {
  // a result opened from someone's link: the eyes have not been learned here, so start from the beginning
  if (mode === 'intro') { location.href = location.pathname; return; }
  try { history.replaceState(null, '', location.pathname); } catch (err) {}
  document.title = 'Drawn';
  if (mode === 'gaze') try { window.webgazer.resume(); } catch (err) {}
  round = 0; glimpses = []; profile = null; art = newArt(); makePlan();
  el('reveal').classList.remove('on', 'show');
  if (!calib) calib = {samples: 0, lastRec: 0, nearSince: 0};
  calib.nearSince = 0; setPhase('center');
}
el('again').addEventListener('click', () => { showCredits(false); stopSynth(); again(); });

// ---------- the sound to play ----------
// The keys are Logic's Musical Typing: A W S E D F T G Y H U J K O L P ; ' are C up to the F an octave and a bit
// above (A is C3, middle C); Z / X shift the octave, C / V the velocity, 1 / 2 bend the pitch down / up while held,
// 3 to 8 set the modulation (vibrato) from none to full, Tab holds the sustain pedal.
const KEYMAP = {KeyA: 0, KeyW: 1, KeyS: 2, KeyE: 3, KeyD: 4, KeyF: 5, KeyT: 6, KeyG: 7, KeyY: 8, KeyH: 9, KeyU: 10, KeyJ: 11,
  KeyK: 12, KeyO: 13, KeyL: 14, KeyP: 15, Semicolon: 16, Quote: 17};
const NOTE_NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
let patch = null, synth = null, octave = 0, velocity = 100;
const down = new Map();   // key code -> midi note it started
function playing() { return phase === 'reveal' && patch && !(document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)); }
function ensureSynth() {
  if (!ac) startAudio();
  if (!ac) return null;
  if (ac.state === 'suspended') ac.resume();
  if (!synth) synth = VibeSynth.create(ac, patch);
  return synth;
}
function stopSynth() { down.clear(); touches.clear(); touchGlows.length = 0; if (synth) synth.close(); synth = null; patch = null; octave = 0; velocity = 100; const h = el('playhint'); if (h) h.classList.remove('on'); }
// a quiet line above the buttons: the sound's name and how to play it; it briefly shows the octave or velocity
// when those change
{
  const st = document.createElement('style');
  st.textContent = `#playhint{margin:0 0 10px 2px;font:11px/1.5 Manrope,system-ui,sans-serif;letter-spacing:.06em;color:var(--quiet);display:none}
#playhint.on{display:block}
#playhint b{font-weight:500;color:var(--ink)}
#playhint .kbd{opacity:.8}`;
  document.head.appendChild(st);
  const h = document.createElement('p'); h.id = 'playhint'; h.setAttribute('aria-live', 'polite');
  el('reveal').prepend(h);
}
let hintTimer = 0;
// a phone or tablet with no keyboard to hand: say how to play it by touch instead
const TOUCH_ONLY = matchMedia('(hover:none) and (pointer:coarse)').matches;
function playHint(flash) {
  const h = el('playhint'); if (!h || !patch) return;
  h.replaceChildren();
  // (the sound has no name of its own: the result's number in the corner is its name)
  const k = document.createElement('span'); k.className = 'kbd';
  k.textContent = flash ? flash.replace(/^ · /, '') : TOUCH_ONLY ? 'slide a thumb across the screen to play it · higher up is louder'
    : 'play it on the keys A S D F G H J K L (W E T Y U for sharps) · Z X octave';
  h.append(k);
  h.classList.add('on');
  clearTimeout(hintTimer);
  if (flash) hintTimer = setTimeout(() => playHint(), 1400);
}
addEventListener('keydown', e => {
  if (!playing() || e.metaKey || e.ctrlKey || e.altKey) return;
  const code = e.code;
  if (code in KEYMAP) {
    e.preventDefault();
    if (e.repeat || down.has(code)) return;
    const m = clamp(60 + octave * 12 + KEYMAP[code], 0, 127), s = ensureSynth(); if (!s) return;
    down.set(code, m); s.noteOn(m, velocity);
    if (art.pulse && !art.hear) art.pulse(velocity / 127);   // (the light listens to the sound itself instead)
    return;
  }
  if (e.repeat) { if (code === 'Tab') e.preventDefault(); return; }
  if (code === 'KeyZ' || code === 'KeyX') {
    octave = clamp(octave + (code === 'KeyX' ? 1 : -1), -3, 3);
    playHint(' · octave C' + (3 + octave));
  } else if (code === 'KeyC' || code === 'KeyV') {
    velocity = clamp(velocity + (code === 'KeyV' ? 20 : -20), 20, 127);
    playHint(' · velocity ' + velocity);
  } else if (code === 'Digit1' || code === 'Digit2') {
    const s = ensureSynth(); if (s) s.bend(code === 'Digit1' ? -2 : 2);
  } else if (/^Digit[3-8]$/.test(code)) {
    const x = (+code.slice(5) - 3) / 5, s = ensureSynth(); if (s) s.mod(x);
    playHint(' · modulation ' + Math.round(x * 100) + '%');
  } else if (code === 'Tab') {
    // only while nothing on the page has the keyboard focus, so Tab still moves between the buttons otherwise
    if (document.activeElement && document.activeElement !== document.body && document.activeElement !== cv) return;
    e.preventDefault(); const s = ensureSynth(); if (s) s.sustain(true);
  }
});
addEventListener('keyup', e => {
  const code = e.code;
  if (down.has(code)) { const m = down.get(code); down.delete(code); if (synth) synth.noteOff(m); return; }
  if (!synth) return;
  if (code === 'Digit1' || code === 'Digit2') synth.bend(0);
  else if (code === 'Tab') synth.sustain(false);
});
// let go of everything if the page loses the keyboard (otherwise a note would hang)
addEventListener('blur', () => { down.clear(); letGoTouches(); if (synth) synth.allOff(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { down.clear(); letGoTouches(); if (synth) synth.allOff(); } });

// ---------- playing it by touch ----------
// On a phone there are no keys, so the screen is the instrument: a thumb slid from left to right climbs a scale
// (five notes to the octave, so nothing sounds wrong; major for warm results, minor for cool ones), low on the left
// and high on the right; higher up the screen plays louder; two thumbs play two notes. A soft light follows each
// thumb and stays a moment after it lifts.
const touches = new Map();   // pointer id -> {m, x, y, at}
const touchGlows = [];        // where thumbs were and when they let go, to fade out
// (results from v=3 links bring their own scale with their sound: see synth.js)
function touchScale() { return patch && patch.scale ? patch.scale : profile && profile.Wm < 0.45 ? [0, 3, 5, 7, 10] : [0, 2, 4, 7, 9]; }
function touchNote(x) {
  const sc = touchScale(), n = sc.length, zones = 2 * n + 1;   // a little over two octaves across the width
  const i = clamp(Math.floor(x / W * zones), 0, zones - 1);
  return clamp(60 + octave * 12 + 12 * Math.floor(i / n) + sc[i % n], 0, 127);
}
const touchVel = y => clamp(Math.round(127 - (y / H) * 90), 30, 127);
const heldByOther = (m, id) => { for (const [k, t] of touches) if (k !== id && t.m === m) return true; return false; };
const keyHolds = m => { for (const v of down.values()) if (v === m) return true; return false; };
function touchOff(id) {
  const t = touches.get(id); if (!t) return;
  touches.delete(id);
  touchGlows.push({x: t.x, y: t.y, at: performance.now(), m: t.m});
  if (synth && !heldByOther(t.m, id) && !keyHolds(t.m)) synth.noteOff(t.m);
}
function letGoTouches() { for (const id of [...touches.keys()]) touchOff(id); }
const touchy = ev => ev.pointerType === 'touch' || ev.pointerType === 'pen';
cv.addEventListener('pointerdown', ev => {
  if (!touchy(ev) || !playing()) return;
  ev.preventDefault();
  try { cv.setPointerCapture(ev.pointerId); } catch (err) {}
  const s = ensureSynth(); if (!s) return;
  const r = cv.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top, m = touchNote(x);
  touches.set(ev.pointerId, {m, x, y, at: performance.now()});
  if (!heldByOther(m, ev.pointerId)) s.noteOn(m, touchVel(y));
});
cv.addEventListener('pointermove', ev => {
  const t = touches.get(ev.pointerId); if (!t) return;
  const r = cv.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top, m = touchNote(x);
  t.x = x; t.y = y;
  if (m === t.m || !synth) return;
  // into the next note: the old one lets go (unless another thumb is on it) and the new one sounds
  const was = t.m; t.m = m; t.at = performance.now();
  if (!heldByOther(was, ev.pointerId) && !keyHolds(was)) synth.noteOff(was);
  if (!heldByOther(m, ev.pointerId)) synth.noteOn(m, touchVel(y));
});
const touchUp = ev => { if (touches.has(ev.pointerId)) { touchOff(ev.pointerId); if (ac && ac.state === 'suspended') ac.resume(); } };
cv.addEventListener('pointerup', touchUp);
cv.addEventListener('pointercancel', touchUp);
cv.addEventListener('lostpointercapture', touchUp);
// the light under each thumb, in the result's own colours: a hot core in one of them fading out through another,
// the colour picked by the note (so sliding across the screen moves through the palette). Brightest just after it
// moves to a new note, a faint after-glow once it lifts. On a pale ground it is laid on rather than added.
function glowCols(m) {
  const cols = resultDesign && resultDesign.cols && resultDesign.cols.length ? resultDesign.cols : [[1, 0.97, 0.92]];
  const i = ((m || 0) % cols.length + cols.length) % cols.length, a = cols[i], b = cols[(i + 1) % cols.length];
  const rgb = c => c.map(x => Math.round(clamp(x, 0, 1) * 255)).join(',');
  const core = rgb(a.map(x => x + (1 - x) * 0.45));   // the centre whitened a little, like a hot light
  return [core, rgb(a), rgb(b)];
}
function drawTouches(now) {
  if (!touches.size && !touchGlows.length) return;
  const R = Math.min(W, H) * 0.16, pale = resultDesign && resultDesign.light;
  ctx.save(); ctx.globalCompositeOperation = pale ? 'source-over' : 'lighter';
  const glow = (x, y, a, rr, m) => {
    const [core, mid, edge] = glowCols(m), k = pale ? 0.8 : 1;
    const g = ctx.createRadialGradient(x, y, 0, x, y, rr);
    g.addColorStop(0, `rgba(${core},${0.5 * a * k})`); g.addColorStop(0.28, `rgba(${mid},${0.26 * a * k})`);
    g.addColorStop(0.65, `rgba(${edge},${0.08 * a * k})`); g.addColorStop(1, `rgba(${edge},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, rr, 0, Math.PI * 2); ctx.fill();
  };
  for (const t of touches.values()) {
    const fresh = Math.max(0, 1 - (now - t.at) / 350);
    glow(t.x, t.y, 0.75 + 0.5 * fresh, R * (1 + 0.25 * fresh), t.m);
  }
  for (let i = touchGlows.length - 1; i >= 0; i--) {
    const k = (now - touchGlows[i].at) / 900;
    if (k >= 1) { touchGlows.splice(i, 1); continue; }
    glow(touchGlows[i].x, touchGlows[i].y, 0.75 * (1 - k) * (1 - k), R * (1 + 0.4 * k), touchGlows[i].m);
  }
  ctx.restore();
}

// ---------- credits ----------
// A quiet "photos" link beside the buttons; it opens the photographs this result was made from (see showCredits).
{
  const st = document.createElement('style');
  st.textContent = `#reveal button.quietlink{border:0;background:none;-webkit-backdrop-filter:none;backdrop-filter:none;color:var(--quiet);font-size:11px;letter-spacing:.08em;padding:0 8px;text-decoration:underline;text-decoration-color:var(--edge);text-underline-offset:4px}
#reveal button.quietlink:hover{background:none;color:var(--ink)}
#credits{left:max(16px,env(safe-area-inset-left,0px));bottom:76px;width:min(760px,calc(100% - 32px));max-height:calc(100% - 100px);overflow:auto;display:none;padding:16px 18px 18px;font:12px/1.5 Manrope,system-ui,sans-serif;color:var(--quiet);z-index:3;-webkit-user-select:text;user-select:text}
#credits.on{display:block}
#credits .head{display:flex;align-items:baseline;gap:12px;margin:0 0 2px}
#credits h2{margin:0;color:var(--ink);font-size:13px;font-weight:500;flex:1}
#credits .head button{min-height:32px;padding:0 12px;font-size:11px}
#credits .how{margin:0 0 14px}
#credits h3{margin:18px 0 8px;font-size:11px;font-weight:500;letter-spacing:.08em;text-transform:lowercase;color:var(--quiet)}
#credits ol{margin:0;padding:0;list-style:none;display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:14px 12px;grid-auto-flow:dense;align-items:start}
#credits ol.also{grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:10px}
#credits li{min-width:0}
#credits li.top{grid-column:span 2}
#credits .pic{display:block;position:relative;aspect-ratio:1;border-radius:8px;overflow:hidden;background:rgba(239,236,230,.06)}
#credits li.top .pic{aspect-ratio:2/1.3}
#credits .pic img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .6s}
#credits .pic:hover img{transform:scale(1.04)}
#credits ol.also .pic{opacity:.62}
#credits ol.also .pic:hover{opacity:1}
#credits .pct{position:absolute;left:8px;top:8px;padding:1px 7px;border-radius:999px;background:rgba(9,9,12,.72);color:var(--ink);font-size:11px;font-variant-numeric:tabular-nums}
#credits .bar{height:2px;margin:6px 0 5px;background:var(--edge);border-radius:2px;overflow:hidden}
#credits .bar i{display:block;height:100%;background:var(--warm)}
#credits .cap{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#credits .cap.name{color:var(--ink)}
#credits ol.also .cap{font-size:11px}
#credits a{color:inherit;text-decoration:none}
#credits a.cap:hover{text-decoration:underline;text-decoration-color:var(--edge);text-underline-offset:3px}
#credits .plain{margin:14px 0 0}`;
  document.head.appendChild(st);
  const btn = document.createElement('button');
  btn.type = 'button'; btn.id = 'creditsBtn'; btn.className = 'quietlink'; btn.textContent = 'photos';
  btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'credits');
  el('again').after(btn);
  const box = document.createElement('div');
  box.className = 'panel'; box.id = 'credits'; box.setAttribute('role', 'region'); box.setAttribute('aria-label', 'The photographs behind this result');
  el('reveal').before(box);
  btn.addEventListener('click', () => showCredits(!box.classList.contains('on')));
  addEventListener('keydown', e => { if (e.key === 'Escape' && box.classList.contains('on')) { showCredits(false); btn.focus(); } });
}
// The photos behind a result: the ones the eyes stayed with, most first, each with its part of the looking (the
// first one large), then the rest of what was shown, smaller. Every one with its author and licence, linked to its
// page on Wikimedia Commons.
function showCredits(on) {
  const box = el('credits'), btn = el('creditsBtn');
  if (!box) return;
  if (on) {
    const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
    const {photos, plain} = shaped(), known = photos.some(x => x.w !== null);
    // (counted in whole percent, as a link keeps them, so a run and its link split the same way)
    const counts = x => Math.round(x.w * 100) >= 2;
    const main = known ? photos.filter(counts) : photos, also = known ? photos.filter(x => !counts(x)) : [];
    const most = main.length ? main[0].w || 0 : 0;
    // (small, but the first: Commons' 330px thumbnail, which a run's own photos already have)
    const small = p => p.thumb || (p.src ? p.src.replace('/1280px-', '/330px-') : '');
    const card = ({p, w}, big, withPart) => {
      const li = make('li', big ? 'top' : ''), url = big ? p.src : small(p);
      li.title = p.name;
      const pic = make('a', 'pic'); pic.href = p.page || '#'; pic.target = '_blank'; pic.rel = 'noopener'; pic.tabIndex = -1; pic.setAttribute('aria-hidden', 'true');
      if (url) { const img = make('img'); img.src = url; img.alt = ''; img.loading = 'lazy'; img.decoding = 'async'; pic.appendChild(img); }
      if (withPart) pic.appendChild(make('span', 'pct', Math.max(1, Math.round(w * 100)) + '%'));
      li.appendChild(pic);
      if (withPart) { const bar = make('div', 'bar'), i = make('i'); i.style.width = (100 * w / (most || 1)).toFixed(1) + '%'; bar.appendChild(i); li.appendChild(bar); }
      const name = make('a', 'cap name', p.name); name.href = p.page || '#'; name.target = '_blank'; name.rel = 'noopener';
      li.append(name, make('span', 'cap', [p.by || (sharedPhotos ? '…' : 'unknown'), p.license].filter(Boolean).join(' · ')));
      return li;
    };
    box.replaceChildren();
    const head = make('div', 'head'), close = make('button', '', 'close');
    close.type = 'button'; close.addEventListener('click', () => { showCredits(false); btn.focus(); });
    head.append(make('h2', '', 'The photographs behind ' + resultNumber()), close);
    box.appendChild(head);
    const whose = sharedPhotos ? 'The eyes that made this' : 'Your eyes';
    box.appendChild(make('p', 'how', !known ? 'The photographs this result was made from, from Wikimedia Commons. (Its link is older than the page keeping how much each one counted.)'
      : main.length ? whose + ' stayed with these, most first. Each one’s part is how much of the looking went to it, later rounds counting for more; the reading of colour, light and mood was made from that.'
      : 'The eyes didn’t settle on any of these for long enough to count. From Wikimedia Commons.'));
    if (main.length) { const ol = make('ol'); main.forEach((x, i) => ol.appendChild(card(x, known && i === 0, known))); box.appendChild(ol); }
    if (known && Math.round(plain * 100) >= 2) box.appendChild(make('p', 'plain', 'The other ' + Math.round(plain * 100) + '% went to the plain shapes and colours the page draws itself when Commons is short of photos.'));
    if (also.length) {
      box.appendChild(make('h3', '', main.length ? 'also shown, barely looked at' : 'shown'));
      const ol = make('ol', 'also'); also.forEach(x => ol.appendChild(card(x, false, false))); box.appendChild(ol);
    }
  }
  box.classList.toggle('on', on);
  btn.setAttribute('aria-expanded', String(on));
}
// sharing is a link to this exact result (see "a result as a link"), not a picture of it: the share sheet where the
// device has one, otherwise the link is copied
el('share').hidden = false;
el('share').textContent = 'Share link';
let shareTimer = 0;
el('share').addEventListener('click', async () => {
  const url = resultLink(), b = el('share');
  const say = t => { b.textContent = t; clearTimeout(shareTimer); shareTimer = setTimeout(() => { b.textContent = 'Share link'; }, 2200); };
  if (navigator.share && matchMedia('(hover:none) and (pointer:coarse)').matches) {
    try { await navigator.share({title: document.title, url}); return; } catch (err) { if (err.name === 'AbortError') return; }
  }
  try { await navigator.clipboard.writeText(url); say('Link copied'); }
  catch (err) { window.prompt('Copy this link:', url); }
});

// ---------- drawing ----------
function draw(now) {
  ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
  const age = now - phaseAt;
  if (phase === 'calib') drawCalib(now);
  else if (phase === 'check') drawCheck(now);
  else if (phase === 'center') {
    world(now, VEIL);
    const k = smooth(Math.min(1, age / 500)), pulse = 0.5 + 0.5 * Math.sin(now / 380);
    ctx.globalAlpha = k * 0.16; ctx.fillStyle = DOT;
    ctx.beginPath(); ctx.arc(W / 2, H / 2, 12 + 6 * pulse, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = k * 0.8; ctx.beginPath(); ctx.arc(W / 2, H / 2, 4.5, 0, Math.PI * 2); ctx.fill();
    // with the mouse, a quiet word for the first two rounds on what to do with it
    if (mode === 'mouse' && round < 2) {
      ctx.globalAlpha = k * 0.55; ctx.font = '300 14px Manrope, system-ui, sans-serif'; ctx.textAlign = 'center';
      if ('letterSpacing' in ctx) ctx.letterSpacing = '1.5px';
      ctx.fillText('rest the pointer on whatever you like', W / 2, H / 2 + Math.min(W, H) * 0.3);
      if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
    }
    ctx.globalAlpha = 1;
    if (art.drawLearn) art.drawLearn(ctx, W, H, now / 1000);
  } else if (phase === 'show') {
    // the four come up, slowly settle, and go; only a soft light on the shape the eyes rest on answers them
    const k = smooth(Math.min(1, age / 350)), drift = Math.min(1, age / GLIMPSE);
    for (let q = 0; q < 4; q++) {
      const p = plan[round].opts[show.layout[q]], r = quadRect(q), g = 3;
      ctx.globalAlpha = k;
      paint(p, r.x + g, r.y + g, r.w - 2 * g, r.h - 2 * g, 1.07 - 0.05 * drift);
    }
    ctx.globalAlpha = 1;
    lookFrame(now, 1.07 - 0.05 * drift, 3, k, age > 150);
  } else if (phase === 'fade') {
    world(now, VEIL);
    const k = 1 - smooth(Math.min(1, age / 600));
    if (k > 0) for (let q = 0; q < 4; q++) {
      const p = plan[round].opts[show.layout[q]], r = quadRect(q);
      ctx.globalAlpha = k; paint(p, r.x + 3, r.y + 3, r.w - 6, r.h - 6, 1.02);
    }
    ctx.globalAlpha = 1;
    if (k > 0) lookFrame(now, 1.02, 3, k, false);   // (what light was left fades with them)
    if (art.drawLearn) art.drawLearn(ctx, W, H, now / 1000);
  } else if (phase === 'reveal') {
    // the veil lifts and the creature is left on the page to live its own life
    const t = age / 1000;
    if (art.hear) art.hear(synth && synth.listen ? synth.listen() : null);   // what is being played, as it sounds
    // the egg cracks open first (about a second); only then do the name and the taped picture come up
    world(now, VEIL * (1 - smooth(Math.min(1, t / 1.5))), smooth(Math.max(0, Math.min(1, (t - 1.6) / 2))));
    drawTouches(now);
  }
}

// ---------- eyes ----------
function readEyes(now) {
  let pos = null;
  try { const tr = window.webgazer.getTracker(); pos = tr && tr.getPositions(); } catch (err) {}
  if (!pos || pos.length < 400 || pos === eye.ref) return;
  eye.ref = pos;
  const d = (a, b) => Math.hypot(pos[a][0] - pos[b][0], pos[a][1] - pos[b][1]);
  const ear = ((d(160, 144) + d(158, 153)) / (2 * d(33, 133)) + (d(385, 380) + d(387, 373)) / (2 * d(362, 263))) / 2;
  if (!isFinite(ear) || ear <= 0) return;
  eye.ear = ear; eye.seenAt = now;
  if (!eye.base) eye.base = ear;
  if (!eye.closed) {
    if (ear > eye.base * 0.85) eye.base += (ear - eye.base) * 0.04;
    if (ear < eye.base * 0.72) { eye.closed = true; eye.closedAt = now; }
  } else if (ear > eye.base * 0.84 || now - eye.closedAt > 1500) eye.closed = false;
}
const canRecord = now => !eye.closed && now - eye.seenAt < 500 && !place.bad;

// The camera picture stays hidden while the face is seen and in a good place. It appears, with its box and
// a line saying what to do, only when the face is lost or has drifted, and goes again once it is back.
const place = {bad: false, since: 0};
function faceInPlace(now) {
  if (now - eye.seenAt > 700) return false;
  const v = document.getElementById('webgazerVideoFeed'), p = eye.ref;
  if (!v || !v.videoWidth || !p) return true;
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const q of p) { if (q[0] < x0) x0 = q[0]; if (q[0] > x1) x1 = q[0]; if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1]; }
  const vw = v.videoWidth, vh = v.videoHeight;
  if (x1 > vw * 1.3 || y1 > vh * 1.3) return true;   // not in video pixels: only being seen can be judged
  const cx = (x0 + x1) / 2 / vw, cy = (y0 + y1) / 2 / vh, fw = (x1 - x0) / vw;
  return cx > 0.22 && cx < 0.78 && cy > 0.18 && cy < 0.82 && fw > 0.12 && fw < 0.7;
}
function watchPlace(now) {
  const active = mode === 'gaze' && phase !== 'intro' && phase !== 'reveal';
  const ok = !active || faceInPlace(now);
  if (ok === !place.bad) { place.since = 0; return; }
  if (!place.since) place.since = now;
  // quick to come back, a little slower to complain
  if (!active || now - place.since > (place.bad ? 500 : 900)) {
    place.bad = !place.bad; place.since = 0;
    if (active || !place.bad) setCamera(place.bad);
    el('place').classList.toggle('on', place.bad);
  }
}
function rec(x, y) { try { window.webgazer.recordScreenPosition(x, y, 'click'); calib.samples++; } catch (err) {} }

// Calibration: dots across the screen, looked at in turn. Decisions are made by quarter, so the quarter
// centres are taught too. Then a check: a dot in each quarter, and the eyes must be seen in that quarter
// before the rounds start. Quarters that fail are taught again and re-checked; if that keeps failing, the
// model is cleared and calibration starts over, and after that the person is asked to adjust and try again.
const QC = [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]];   // quarter centres, as fractions
const CHECK_HOLD = 0.9, CHECK_LIMIT = 4500, FIXES = 2;
let check = null, tries = {fixes: 0, resets: 0};
function startCalib(now, pts, after) {
  if (!pts) {
    pts = [];
    for (const y of [0.14, 0.5, 0.86]) for (const x of [0.1, 0.5, 0.9]) pts.push([x, y]);
    pts.push(...QC);
    shuffle(pts);
  }
  calib = {pts, i: 0, born: now, lastRec: 0, samples: calib ? calib.samples : 0, nearSince: 0, after: after || [0, 1, 2, 3]};
  setPhase('calib');
}
function startCheck(now, quads) {
  check = {queue: shuffle(quads.slice()), i: 0, born: now, prog: 0, passed: [], failed: [], flash: 0};
  setPhase('check');
}
function finishCheck(now) {
  const failed = check.failed;
  if (!failed.length) { tries = {fixes: 0, resets: 0}; check = null; calib.nearSince = 0; setPhase('center'); return; }
  if (tries.fixes < FIXES) {
    // teach the failed quarters again: their centre and two points either side
    tries.fixes++;
    const pts = [];
    for (const q of failed) { const [x, y] = QC[q]; pts.push([x, y], [x - 0.12, y - 0.1], [x + 0.12, y + 0.1]); }
    startCalib(now, shuffle(pts), failed);
  } else if (tries.resets < 1) {
    tries.resets++; tries.fixes = 0;
    try { window.webgazer.clearData(); } catch (err) {}
    startCalib(now);
  } else stuck();
}
// It could not learn the eyes well enough: say what usually helps, and let them start over.
function stuck() {
  tries = {fixes: 0, resets: 0}; check = null;
  place.bad = false; place.since = 0; el('place').classList.remove('on');
  setPhase('intro'); setCamera(true);   // here the camera stays up, so they can see how they sit before trying again
  el('introMsg').textContent = 'We couldn’t follow your eyes well enough. More light on your face and keeping your head still usually helps.';
  el('intro').style.display = ''; el('begin').disabled = false;
}
function tickCalib(now, dt) {
  if (phase === 'calib') {
    const c = calib, age = now - c.born, [px, py] = c.pts[c.i];
    if (age >= 500 && age <= 1500 && now - c.lastRec >= 80 && canRecord(now)) { c.lastRec = now; rec(px * W, py * H); }
    if (age > 1650) {
      c.i++; c.born = now;
      if (c.i >= c.pts.length) startCheck(now, c.after);
    }
  } else if (phase === 'check') {
    // nothing is recorded here: this only measures the model
    const k = check, q = k.queue[k.i], age = now - k.born;
    if (place.bad && !k.flash) { k.born += dt * 1000; return; }   // a lost face is not a failed quarter
    if (k.flash) { if (now - k.flash > 450) { k.i++; k.born = now; k.prog = 0; k.flash = 0; if (k.i >= k.queue.length) finishCheck(now); } return; }
    if (age > 500) {
      const at = ptr.in ? quadOf(ptr.x, ptr.y) : -1;
      k.prog = at === q ? k.prog + dt : Math.max(0, k.prog - dt * 0.5);
      if (k.prog >= CHECK_HOLD) { k.passed.push(q); k.flash = now; ping(); }
      else if (age > CHECK_LIMIT) { k.failed.push(q); k.flash = now; }
    }
  } else if (phase === 'center' && mode === 'gaze') {
    // the centre point between rounds doubles as a quiet top-up for the model
    const age = now - phaseAt;
    if (age >= 450 && age <= 1500 && now - calib.lastRec >= 120 && canRecord(now)) { calib.lastRec = now; rec(W / 2, H / 2); }
  }
}
function dot(x, y, age, fade, ring) {
  const k = smooth(Math.min(1, age / 300));
  ctx.globalAlpha = 0.16 * k * fade; ctx.fillStyle = DOT;
  ctx.beginPath(); ctx.arc(x, y, 14 + 5 * Math.sin(age / 200), 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 0.85 * k * fade; ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill();
  if (ring > 0) {
    ctx.globalAlpha = 0.7 * fade; ctx.strokeStyle = DOT; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(x, y, 26, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, ring)); ctx.stroke();
  }
  ctx.globalAlpha = 1;
}
function drawCalib(now) {
  const c = calib, age = now - c.born, [px, py] = c.pts[c.i];
  dot(px * W, py * H, age, 1 - smooth(Math.max(0, (age - 1450) / 200)), 0);
}
function drawCheck(now) {
  const k = check; if (!k || k.i >= k.queue.length) return;
  const q = k.queue[k.i], [fx, fy] = QC[q], age = now - k.born;
  // a faint wash over the quarter the eyes are in, so it is plain whether the right one is being seen
  const at = ptr.in ? quadOf(ptr.x, ptr.y) : -1;
  if (at >= 0 && !k.flash) { const r = quadRect(at); ctx.fillStyle = at === q ? `rgba(${DOTRGB},0.06)` : `rgba(${DOTRGB},0.035)`; ctx.fillRect(r.x, r.y, r.w, r.h); }
  if (k.flash) {
    const f = (now - k.flash) / 450, ok = k.passed.includes(q);
    if (ok) { ctx.globalAlpha = 0.35 * (1 - f); ctx.fillStyle = DOT; ctx.beginPath(); ctx.arc(fx * W, fy * H, 26 + 30 * f, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; }
    dot(fx * W, fy * H, 1000, 1 - f, ok ? 1 : 0);
  } else dot(fx * W, fy * H, age, 1, k.prog / CHECK_HOLD);
}

// One Euro filter: steady while the eyes rest, quick to follow a real jump.
function makeEuro(minCut, beta, dCut) { return {minCut, beta, dCut, x: null, dx: 0, t: 0}; }
function euro(f, v, t) {
  if (f.x === null) { f.x = v; f.t = t; f.dx = 0; return v; }
  const dt = Math.max(0.001, (t - f.t) / 1000); f.t = t;
  const al = cut => 1 / (1 + 1 / (2 * Math.PI * cut * dt));
  f.dx += al(f.dCut) * ((v - f.x) / dt - f.dx);
  f.x += al(f.minCut + f.beta * Math.abs(f.dx)) * (v - f.x);
  return f.x;
}
const eu = {x: makeEuro(0.8, 0.002, 1), y: makeEuro(0.8, 0.002, 1)};
function onGaze(data) {
  if (!data || mode !== 'gaze' || eye.closed) return;
  const now = performance.now(), x = data.x, y = data.y;
  if (!isFinite(x) || !isFinite(y) || x < -200 || y < -200 || x > W + 200 || y > H + 200) return;
  if (!gz.has || now - gz.t > 700) { eu.x.x = null; eu.y.x = null; gz.has = true; }
  ptr.x = Math.max(0, Math.min(W, euro(eu.x, x, now))); ptr.y = Math.max(0, Math.min(H, euro(eu.y, y, now)));
  gz.t = now; ptr.t = now; ptr.in = true;
}
function setCamera(on) { cameraOn = on; try { window.webgazer.showVideoPreview(on); window.webgazer.showFaceFeedbackBox(on); } catch (err) {} }

// What the camera permission is right now: 'granted', 'denied', 'prompt', or 'unknown' where the browser won't say.
async function cameraPermission() {
  try { return (await navigator.permissions.query({name: 'camera'})).state; } catch (err) { return 'unknown'; }
}
const ASK = 'Your browser will ask to use your camera. Choose Allow.';
const BLOCKED = 'The camera is blocked for this page. Allow it from the camera icon in the address bar, then press Begin again.';
async function startEyes() {
  const btn = el('begin'), msg = el('introMsg');
  btn.disabled = true;
  if (mode === 'gaze') {
    // the tracker is already running (calibration failed before): clear what it learned and start again
    try { window.webgazer.clearData(); } catch (err) {}
    msg.textContent = ''; el('intro').style.display = 'none'; setCamera(false);
    startCalib(performance.now());
    return;
  }
  try {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('no-camera-api');
    const perm = await cameraPermission();
    if (perm === 'denied') throw new Error('blocked');
    msg.textContent = perm === 'granted' ? '' : ASK;
    // ask for the camera ourselves first, so the browser's question appears straight away and a refusal is caught here
    try { (await navigator.mediaDevices.getUserMedia({video: true})).getTracks().forEach(t => t.stop()); }
    catch (err) { throw new Error(err && (err.name === 'NotAllowedError' || err.name === 'SecurityError') ? 'blocked' : 'no-camera'); }
    msg.textContent = '';
    if (!window.webgazer) {
      await new Promise((ok, fail) => { const s = document.createElement('script'); s.src = WEBGAZER_URL; s.onload = ok; s.onerror = () => fail(new Error('load')); document.head.appendChild(s); });
    }
    const wg = window.webgazer;
    wg.params.faceMeshSolutionPath = FACE_MESH_PATH;
    wg.saveDataAcrossSessions(false); wg.setRegression('ridge'); wg.applyKalmanFilter(true); wg.setGazeListener(onGaze);
    await wg.begin();
    try { wg.removeMouseEventListeners(); wg.showPredictionPoints(false); wg.showFaceOverlay(false); } catch (err) {}
    setCamera(false);   // shown again only if the face needs putting back in place
    mode = 'gaze'; el('intro').style.display = 'none'; startAudio();
    startCalib(performance.now());
  } catch (err) {
    const m = err && err.message;
    const why = m === 'blocked' ? BLOCKED
      : m === 'no-camera' ? 'No camera could be found. Connect one, then press Begin again.'
      : m === 'load' ? 'The eye tracker could not be loaded. Check your connection, then press Begin again.'
      : m === 'no-camera-api' ? 'This browser cannot reach a camera here.'
      : 'The eye tracker could not start (' + String(m || err).slice(0, 120) + '). Press Begin to try again.';
    console.error(err);
    try { window.webgazer && window.webgazer.end(); } catch (e2) {}
    msg.textContent = why + ' Or use the mouse instead.';
    btn.disabled = false;
    // with no camera to be had, the mouse becomes the way in
    btn.classList.remove('main'); el('mouse').classList.add('main');
  }
}
el('begin').addEventListener('click', startEyes);
// Without a camera, or without wanting to give one: the pointer stands in for the eyes. Everything else is the
// same: the rounds, what is kept (where it rested, how long, where it went first, how it moved), and the reading.
function startMouse() {
  if (mode === 'gaze') { setCamera(false); try { window.webgazer.end(); } catch (err) {} }
  mode = 'mouse'; document.body.classList.add('mouse');
  el('intro').style.display = 'none'; el('introMsg').textContent = ''; startAudio();
  calib = {samples: 0, lastRec: 0, nearSince: 0};
  setPhase('center');
}
el('mouse').addEventListener('click', startMouse);
window.drawnMouse = startMouse;   // (also how the tests run it)
const pointAt = ev => {
  if (mode !== 'mouse') return;
  const r = cv.getBoundingClientRect();
  ptr.x = ev.clientX - r.left; ptr.y = ev.clientY - r.top; ptr.in = true; ptr.t = performance.now();
};
cv.addEventListener('pointermove', pointAt);
cv.addEventListener('pointerdown', pointAt);   // (a finger on a touch screen counts from where it lands)
cv.addEventListener('pointerleave', () => { if (mode === 'mouse') ptr.in = false; });

// ---------- sound: a soft chime per pick, rising through the rounds; small cartoon noises at the end ----------
let ac = null;
function sfx(kind) {
  if (!ac) return;
  const t = ac.currentTime, out = ac.createGain(); out.gain.value = 0.5; out.connect(ac.destination);
  const tone = (type, f0, f1, dur, vol, delay = 0) => {
    const o = ac.createOscillator(), g = ac.createGain(), s = t + delay;
    o.type = type; o.frequency.setValueAtTime(f0, s); o.frequency.exponentialRampToValueAtTime(f1, s + dur);
    g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(vol, s + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, s + dur);
    o.connect(g).connect(out); o.start(s); o.stop(s + dur + 0.02);
  };
  const noise = (dur, vol, freq) => {
    const n = Math.floor(ac.sampleRate * dur), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    src.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; g.gain.value = vol;
    src.connect(f).connect(g).connect(out); src.start(t);
  };
  switch (kind) {
    case 'boop': tone('sine', 520, 260, 0.18, 0.18); break;
    case 'boing': tone('triangle', 140, 420, 0.28, 0.16); tone('sine', 300, 90, 0.3, 0.06, 0.05); break;
    case 'pop': tone('sine', 900, 1500, 0.07, 0.12); break;
    case 'whistle': tone('sine', 1200, 1900, 0.9, 0.06); tone('sine', 1205, 1910, 0.9, 0.04); break;
    case 'bell': tone('triangle', 1568, 1560, 0.5, 0.08); tone('triangle', 1568, 1560, 0.5, 0.08, 0.22); break;
    case 'clack': for (let i = 0; i < 6; i++) tone('square', 1800, 900, 0.03, 0.04, i * 0.11); break;
    case 'zap': tone('sawtooth', 1400, 120, 0.25, 0.06); break;
    case 'whoosh': noise(0.6, 0.5, 700); break;
    case 'swell':   // the light blooming: a low chord that rises and fades
      for (const [f, d] of [[196, 0], [293.66, 0.12], [392, 0.24], [587.33, 0.4]]) { tone('sine', f * 0.98, f, 3.2, 0.05, d); tone('sine', f * 1.003, f * 1.004, 3.2, 0.03, d + 0.02); }
      break;
    case 'absorb': {   // between rounds: a soft breath in as the colours spiral into the light, and a low note as it settles
      const n = Math.floor(ac.sampleRate * 1.2), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      src.buffer = b; f.type = 'bandpass'; f.Q.value = 1.4;
      f.frequency.setValueAtTime(260, t); f.frequency.exponentialRampToValueAtTime(1500, t + 1.05);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.05, t + 0.9); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);
      src.connect(f).connect(g).connect(out); src.start(t); src.stop(t + 1.2);
      tone('sine', 98, 97, 1.8, 0.05, 1.05); tone('sine', 147, 146.5, 1.6, 0.025, 1.07);
      break;
    }
  }
}
function startAudio() { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (err) {} }
function ping() {   // a quiet tick when a quarter passes the check
  if (!ac) return;
  const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
  o.type = 'sine'; o.frequency.value = 880;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.03, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 0.55);
}
function chime(i) {
  if (!ac) return;
  const f = [392, 440, 493.88, 523.25, 587.33, 659.25, 698.46, 783.99, 880][i % 9], t = ac.currentTime;
  for (const [mul, vol] of [[1, 0.06], [2, 0.02]]) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = 'triangle'; o.frequency.value = f * mul;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 2.5);
  }
}

function resize() {
  const box = cv.getBoundingClientRect();
  const nW = Math.max(1, box.width), nH = Math.max(1, box.height);
  dpr = Math.min(2, devicePixelRatio || 1);
  cv.width = Math.round(nW * dpr); cv.height = Math.round(nH * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  W = nW; H = nH;
}

let last = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
  if (mode === 'gaze' && now - gz.t > 700) ptr.in = false;
  if (phase === 'center' || phase === 'show' || phase === 'fade') tickRounds(now, dt);
  draw(now);
  requestAnimationFrame(frame);
}

makePlan(!/[#&]v=\d/.test(location.hash));
// the creature's handwriting is only used on the canvas, so ask for it now rather than when the first word is drawn
if (document.fonts) for (const f of STYLE === 'minimal' || ENGINE !== window.CreatureArt ? ['300 24px Manrope'] : ['400 24px Gaegu', '700 24px Gaegu']) document.fonts.load(f).catch(() => {});
resize();
new ResizeObserver(() => resize()).observe(el('stage'));
setPhase('intro');
requestAnimationFrame(frame);
let lastTick = 0;
setInterval(() => {
  const now = performance.now(), dt = Math.min(0.1, (now - (lastTick || now)) / 1000); lastTick = now;
  if (mode === 'gaze' && phase !== 'reveal') { readEyes(now); watchPlace(now); tickCalib(now, dt); }
}, 20);
// testing only: the state of things, and the reading a given set of glimpses would give
window.drawnDebug = () => ({phase, round, glimpses, profile, plan, show, ptr, calib, check, tries, art, W, H, feats, LIVE, leans, openingJob, OLD_PHOTOS, LOOK, melt});
// testing only: a pretend viewer. appeal(item, {tags, f}) says how much a picture draws them; their eyes share each
// glimpse out by that (sharper with focus), and the run is picked and read exactly as a real one would be.
// back: how often the pretend eyes come back to a picture; keep: remember what it showed, as a real run does
// live: look for live photos between glimpses, as a real run does (waiting for each search, as a real run nearly does)
window.drawnSim = async (appeal, focus = 4, back = 0, keep = false, live = true) => {
  if (!openingJob) findOpening();
  await openingJob.done;
  const keepPlan = plan, keepG = glimpses, keepShown = new Set(shown), keepCrops = new Map(cropsMade);
  plan = []; glimpses = []; shown.clear(); cropsMade.clear();
  for (let r = 0; r < GLIMPSES; r++) {
    if (live && r > 0) await steer(r);
    plan[r] = pickGlimpse(r);
    if (keep) remember(plan[r].opts);
    const items = plan[r].opts, ap = items.map(it => appeal(it, {tags: Object.fromEntries(MOODS.map((m, i) => [m, tagsOf(it)[i]])), f: feats.get(it.src) || {}}));
    const ex = ap.map(a => Math.exp(a * focus + Math.random() * 0.4)), s = ex.reduce((x, y) => x + y, 0), dwell = ex.map(e => e / s * 3.3);
    const firstQ = dwell.indexOf(Math.max(...dwell));
    const visits = dwell.map(d => d > 0.2 ? 1 + (Math.random() < back * Math.min(1, d) ? 1 + (Math.random() < back * 0.5 ? 1 : 0) : 0) : 0);
    glimpses.push({items, dwell, visits, firstQ, firstAt: 420, switches: 3, edge: 0.4, seen: 3.3});
  }
  const p = readProfile(), out = {rounds: plan.map(r => r.opts.map(o => (o.live ? '° ' : '') + o.name + (o.crop ? '*' : ''))), p, design: designFor(p), plan, glimpses};
  plan = keepPlan; glimpses = keepG; shown.clear(); keepShown.forEach(s => shown.add(s));
  cropsMade.clear(); keepCrops.forEach((v, k) => cropsMade.set(k, v));
  return out;
};
window.drawnRead = gs => { const keep = glimpses; glimpses = gs; const p = readProfile(); glimpses = keep; return {p, parts: designFor(p)}; };
// testing only: a pretend run (as drawnSim) that goes on to the last screen, as if the eyes had done it
window.drawnSimReveal = async (appeal, focus = 4, back = 0) => {
  const r = await window.drawnSim(appeal, focus, back);
  mode = 'mouse'; el('intro').style.display = 'none';
  plan = r.plan; glimpses = r.glimpses; round = GLIMPSES;
  startReveal();
  return resultLink();
};
// testing only: one photo (by its place in LIVE, or its src) with the light resting at (fx, fy) of it for
// a second and a half, beside the photo without it, on a canvas of its own laid over the page (null clears it)
// (drag: [dx, dy] in pixels shows the liquid warp too, as if the eyes had been moving that way; melt: its strength)
window.drawnLook = (which, fx = 0.5, fy = 0.5, wide = 900, cross, drag, meltK = 1) => {
  const old = document.getElementById('_look'); if (old) old.remove();
  if (which === null) return null;
  if (cross !== undefined) { CROSS = cross; LOOK.clear(); }
  const p = typeof which === 'number' ? LIVE[which] : findPhoto(which), A = p && lookMap(p), im = p && (ready.get(p.src) || small.get(p.src));
  if (!A || !im) return 'not loaded';
  const c = document.createElement('canvas'), w = wide / 2 - 4, h = w * 9 / 16;
  c.id = '_look'; c.width = wide; c.height = h; c.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;background:#111';
  document.body.appendChild(c);
  const g = c.getContext('2d'), rect = {x: wide / 2 + 4, y: 0, w, h}, box = coverBox(rect.x, rect.y, w, h, A.iw, A.ih);
  cover(g, im, 0, 0, w, h); cover(g, im, rect.x, rect.y, w, h);
  A.M.fill(0); A.seed = -1;
  if (drag) {
    const was = {x: gazeAt.x, y: gazeAt.y, M: MELT}, px = box.x + fx * box.w, py = box.y + fy * box.h, v = [drag[0] / 0.03, drag[1] / 0.03];
    MELT = meltK; melt.q = -1;
    for (let i = 0; i <= 60; i++) {
      gazeAt.x = px - v[0] * (60 - i) / 60; gazeAt.y = py - v[1] * (60 - i) / 60;
      cover(g, im, rect.x, rect.y, w, h); liquify(0, im, box, rect, 1 / 60, i / 60, 1, true, g, 1);
    }
    melt.q = -1; melt.k = 0; MELT = was.M; gazeAt.x = was.x; gazeAt.y = was.y;
  }
  const seed = Math.floor(fy * A.h) * A.w + Math.floor(fx * A.w);
  for (let i = 0; i < 90; i++) lookDraw(A, seed, 1 / 60, i / 60, box, rect, 0, g);
  lookDraw(A, seed, 1 / 60, 1.5, box, rect, 1, g);
  return p.name;
};
window.drawnAudio = () => ({state: ac && ac.state, time: ac && ac.currentTime, heard: synth && synth.listen ? synth.listen() : null});
window.drawnResult = () => ({link: phase === 'reveal' ? resultLink() : null, seed: resultSeed, profile, patch, name: art.name && art.name()});

// opened from a result's link: show that result
{ const r = /[#&]v=\d/.test(location.hash) && readLink(location.hash); if (r) openShared(r); }
}
