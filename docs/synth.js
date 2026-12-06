// Drawn: the sound. The same reading of the eyes that makes the picture also makes a playable synthesiser patch,
// so the instrument feels like the piece: glowing pictures make clear bell-like sines with a shimmer an octave up,
// charged ones make bright, driven, detuned saws with a snappy filter, flowing ones make wide slow-swelling pads that
// drift, calm ones make soft, dark, long-tailed tones in a big room, clustered ones make short plucks scattered
// into echoes, geometric ones make hollow square-wave tones with a fifth in them and a ping-pong delay.
// Light, colourful and warm leanings shade the filter and the room. Nothing is picked from a list: every mood feeds
// every setting a little, so two people rarely get the same sound.
// design(profile) -> patch (plain numbers);  create(audioContext, patch, destination) -> a polyphonic instrument,
// whose listen() says what it sounds like at this moment (for the picture to move with).
window.VibeSynth = (() => {
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const MOOD_WORD = {Cm: 'hushed', Ch: 'jagged', Gl: 'glass', Fl: 'drifting', Cl: 'scattered', Ge: 'crystal'};

// ver: the result link's version. Links before v=3 keep exactly the sound they always had (design2); v=3 results get
// design3, which reaches much further. rand: the result's own dice (seeded by the page), for the few choices the
// reading leaves open.
function design(p, ver = 4, rand = Math.random) { return ver >= 3 ? design3(p, rand, ver) : design2(p); }

function design2(p) {
  // each leaning, softened, so a strong one shapes the sound without pinning every setting to its limit
  const v = k => p && p[k] !== undefined ? p[k] : 0.5, c = k => (v(k) - 0.5) * 0.7, c01 = x => clamp(x, 0, 1), pos = k => Math.max(0, c(k));
  // the tone: a blend of two waves, chosen by the moods
  const waves = [
    ['sine', 0.35 + pos('Gl') * 2.2 + pos('Cm') * 0.8],
    ['triangle', 0.3 + pos('Cm') * 1.4 + pos('Fl') * 0.8],
    ['sawtooth', 0.2 + pos('Ch') * 2.4 + pos('Fl') * 1.2 + pos('Bu') * 0.6],
    ['square', 0.12 + pos('Ge') * 2.4 + pos('Cl') * 0.5]
  ].sort((a, b) => b[1] - a[1]);
  const mixB = clamp(waves[1][1] / (waves[0][1] + waves[1][1]), 0, 0.5);
  const P = {
    waveA: waves[0][0], waveB: waves[1][0], mixB,
    unison: 1 + Math.round(c01(0.2 + c('Fl') * 1.6 + c('Ch') * 0.8)) * 2,          // 1 or 3 voices per note
    spread: lerp(3, 22, c01(0.3 + c('Fl') * 1.0 + c('Ch') * 0.8)),                 // cents between them
    shimmer: c01(0.1 + c('Gl') * 1.1) * 0.35,                                     // a sine an octave up
    sub: c01(0.1 + c('Wm') * 0.9 + c('Cm') * 0.4) * 0.4,                            // a sine an octave down
    fifth: c01(c('Ge') * 1.4) * 0.22,                                               // a quiet fifth above
    sparkle: c01(c('Cl') * 1.6) * 14,                                               // each note slightly out, cents
    attack: 0.003 + Math.pow(c01(0.25 + c('Cm') * 0.9 + c('Fl') * 0.9 - c('Ch') * 0.8 - c('Cl') * 0.9 - c('Qk') * 0.2), 2) * 1.4,
    decay: lerp(0.12, 1.6, c01(0.4 + c('Cm') * 0.6 + c('Gl') * 0.4 - c('Ch') * 0.3)),
    sustain: c01(0.7 - c('Cl') * 1.3 - c('Ge') * 0.3 + c('Fl') * 0.4 + c('Cm') * 0.2),
    release: lerp(0.08, 3.2, c01(0.35 + c('Cm') * 0.9 + c('Gl') * 0.6 + c('Fl') * 0.4 - c('Ch') * 0.5 - c('Ge') * 0.2)),
    cutoff: lerp(450, 7000, Math.pow(c01(0.45 + c('L') * 0.6 + c('Sa') * 0.35 - c('Wm') * 0.35 + c('Ch') * 0.4 + c('Ge') * 0.2 - c('Cm') * 0.4), 1.6)),
    reso: lerp(0.5, 9, c01(0.15 + c('Ch') * 0.7 + c('Ge') * 0.7 + c('Ed') * 0.2)),
    envOct: lerp(0, 4, c01(0.3 + c('Ch') * 1.0 + c('Cl') * 0.8 + c('Qk') * 0.3 - c('Cm') * 0.6)),   // filter opens on each note
    drive: c01(c('Ch') * 1.6 + c('Bu') * 0.3),
    lfoRate: lerp(0.15, 6.5, c01(0.35 + c('Ch') * 1.0 - c('Cm') * 0.6 + c('Rs') * 0.2)),
    vibrato: lerp(0, 14, c01(c('Fl') * 1.2 + c('Gl') * 0.4)),                       // cents, before the mod keys
    tremolo: c01(c('Ch') * 0.8 + c('Cl') * 0.3) * 0.35,
    room: c01(0.3 + c('Cm') * 0.9 + c('Gl') * 0.7 + c('Fl') * 0.5 - c('Ch') * 0.4 - c('Ge') * 0.2) * 0.55,
    roomSize: lerp(0.9, 5, c01(0.35 + c('Cm') * 0.8 + c('Fl') * 0.6 + c('Ed') * 0.3)),
    roomDark: c01(0.4 + c('Wm') * 0.8 - c('L') * 0.4),
    echo: c01(c('Cl') * 1.1 + c('Ge') * 0.8 + c('Fl') * 0.2) * 0.45,
    echoTime: lerp(0.16, 0.46, c01(0.5 - c('Ch') * 0.8 + c('Cm') * 0.6)),
    echoFeed: lerp(0.2, 0.55, c01(0.3 + c('Cl') * 0.8 + c('Fl') * 0.5)),
    pingpong: c('Ge') > 0.05 || c('Cl') > 0.15
  };
  // short, single, unsaturated sounds carry less energy than held, driven, doubled ones: even them out
  P.level = clamp(1.6 - 0.7 * P.sustain - 0.5 * P.drive + (P.unison === 1 ? 0.3 : 0) + 0.6 * Math.min(P.attack, 1) + (P.cutoff < 1200 ? 0.3 : 0), 0.8, 2.4);
  // its name: the strongest mood, then what kind of thing it is to play
  const lead = Object.keys(MOOD_WORD).sort((a, b) => c(b) - c(a))[0];
  const kind = P.sustain < 0.3 ? 'pluck' : P.attack > 0.35 ? 'pad' : P.waveA === 'sine' ? (P.release > 1.4 ? 'bells' : 'tone')
    : P.waveA === 'square' ? 'organ' : P.waveA === 'sawtooth' ? (P.drive > 0.4 ? 'lead' : 'strings') : 'flute';
  P.name = (c(lead) > 0.04 ? MOOD_WORD[lead] + ' ' : 'plain ') + kind;
  return P;
}

// ---------- v=3: a much wider range ----------
// The leanings are no longer softened, so they reach the ends of every setting, and they now choose between three
// ways of making a tone as well as shaping it:
//   analog   two classic waves blended and filtered (charged and flowing leanings)
//   fm       one sine bending another: bells, glassy keys, metal, electric piano (glowing, geometric, clustered)
//   harmonic a tone built from its overtones: hollow reeds, organ drawbars, airy vowel-like choirs (calm, made things)
// and they add: breath (filtered noise under the note: flowing, calm, edges), glide (eyes that lingered on one
// picture: each note slides in from the last), chords (eyes that roamed over all four: each key plays a small stack),
// a pulse (eyes that kept coming back: the sound comes back too, chopped in time), a slow filter sweep, a register
// shift up or down, and a scale of its own for playing by touch.
const SCALES = {
  Cm: [[0, 2, 4, 7, 9], [0, 2, 3, 7, 9]],          // major pentatonic / kumoi
  Ch: [[0, 3, 5, 6, 7, 10], [0, 1, 5, 7, 10]],     // blues / in
  Gl: [[0, 2, 4, 7, 11], [0, 2, 4, 6, 7, 11]],     // major seventh pentatonic / lydian six
  Fl: [[0, 2, 4, 6, 8, 10], [0, 2, 3, 5, 7, 10]],  // whole tone / dorian six
  Cl: [[0, 2, 4, 7, 9], [0, 3, 5, 7, 10]],         // major / minor pentatonic
  Ge: [[0, 2, 5, 7, 9], [0, 2, 3, 7, 8]]           // yo / hirajoshi
};
const STACKS = {Cm: [7], Ch: [7], Gl: [12, 19], Fl: [5, 10], Cl: [12], Ge: [7, 12]};
function design3(p, rand, ver = 3) {
  const v = k => p && p[k] !== undefined ? p[k] : 0.5, c = k => v(k) - 0.5, c01 = x => clamp(x, 0, 1), pos = k => Math.max(0, c(k));
  const r = () => rand() - 0.5;
  // the moods ranked (a pinch of dice breaks near-ties); the leading one sets the scale, the stack and the name
  const moods = Object.keys(MOOD_WORD).map(k => [k, c(k) + r() * 0.06]).sort((a, b) => b[1] - a[1]);
  const lead = moods[0][0], warm = v('Wm') >= 0.48;
  // how the tone is made
  const eng = [
    ['analog', c('Ch') * 1.0 + c('Fl') * 0.6 + c('Bu') * 0.3 + r() * 0.12],
    ['fm', c('Gl') * 0.9 + c('Ge') * 0.6 + c('Cl') * 0.5 + c('L') * 0.3 + r() * 0.12],
    ['harmonic', c('Cm') * 0.8 + c('Ge') * 0.4 + c('Wm') * 0.4 + c('Mk') * 0.3 - c('Ch') * 0.3 + r() * 0.12]
  ].sort((a, b) => b[1] - a[1])[0][0];
  const waves = [
    ['sine', 0.35 + pos('Gl') * 2.2 + pos('Cm') * 0.8],
    ['triangle', 0.3 + pos('Cm') * 1.4 + pos('Fl') * 0.8],
    ['sawtooth', 0.2 + pos('Ch') * 2.4 + pos('Fl') * 1.2 + pos('Bu') * 0.6],
    ['square', 0.12 + pos('Ge') * 2.4 + pos('Cl') * 0.5]
  ].map(w => [w[0], w[1] + rand() * 0.25]).sort((a, b) => b[1] - a[1]);
  const fx = v('Fx'), roam = 1 - fx;
  const P = {
    ver: 3, engine: eng,
    waveA: waves[0][0], waveB: waves[1][0], mixB: clamp(waves[1][1] / (waves[0][1] + waves[1][1]), 0, 0.5),
    unison: eng === 'analog' ? 1 + Math.round(c01(0.3 + c('Fl') * 1.6 + c('Ch') * 0.9 + r() * 0.3)) * 2 : 1,
    spread: lerp(3, 28, c01(0.3 + c('Fl') * 1.2 + c('Ch') * 0.9)),
    shimmer: c01(0.05 + c('Gl') * 1.4) * 0.35,
    sub: c01(c('Wm') * 1.1 + c('Cm') * 0.5 + c('Bu') * 0.3 + r() * 0.2) * 0.45,
    fifth: c01(c('Ge') * 1.6) * 0.22,
    sparkle: c01(c('Cl') * 2) * 18,
    attack: 0.002 + Math.pow(c01(0.25 + c('Cm') * 1.3 + c('Fl') * 1.3 - c('Ch') * 1.1 - c('Cl') * 1.2 - c('Qk') * 0.3 + r() * 0.15), 2) * 1.8,
    decay: lerp(0.08, 2.2, c01(0.4 + c('Cm') * 0.9 + c('Gl') * 0.6 - c('Ch') * 0.4 + r() * 0.2)),
    sustain: c01(0.65 - c('Cl') * 1.8 - c('Ge') * 0.4 + c('Fl') * 0.6 + c('Cm') * 0.3 + r() * 0.2),
    release: lerp(0.06, 4.5, c01(0.35 + c('Cm') * 1.2 + c('Gl') * 0.8 + c('Fl') * 0.6 - c('Ch') * 0.7 - c('Ge') * 0.3)),
    cutoff: lerp(320, 9000, Math.pow(c01(0.45 + c('L') * 0.9 + c('Sa') * 0.5 - c('Wm') * 0.5 + c('Ch') * 0.6 + c('Ge') * 0.3 - c('Cm') * 0.6), 1.5)),
    reso: lerp(0.5, 13, c01(0.1 + c('Ch') * 1.0 + c('Ge') * 1.0 + c('Ed') * 0.3 + r() * 0.2)),
    envOct: lerp(0, 5, c01(0.3 + c('Ch') * 1.4 + c('Cl') * 1.1 + c('Qk') * 0.4 - c('Cm') * 0.8)),
    drive: c01(c('Ch') * 2.2 + c('Bu') * 0.5 - 0.05),
    lfoRate: lerp(0.12, 7, c01(0.35 + c('Ch') * 1.4 - c('Cm') * 0.8 + c('Rs') * 0.4)),
    vibrato: lerp(0, 18, c01(c('Fl') * 1.6 + c('Gl') * 0.5 + r() * 0.1)),
    tremolo: c01(c('Ch') * 1.1 + c('Cl') * 0.4) * 0.4,
    room: c01(0.3 + c('Cm') * 1.3 + c('Gl') * 1.0 + c('Fl') * 0.7 - c('Ch') * 0.6 - c('Ge') * 0.3) * 0.6,
    roomSize: lerp(0.7, 6.5, c01(0.35 + c('Cm') * 1.1 + c('Fl') * 0.8 + c('Ed') * 0.5)),
    roomDark: c01(0.4 + c('Wm') * 1.1 - c('L') * 0.6),
    echo: c01(c('Cl') * 1.5 + c('Ge') * 1.1 + c('Fl') * 0.3 + (v('Rt') - 0.5) * 0.6) * 0.5,
    echoTime: lerp(0.12, 0.52, c01(0.5 - c('Ch') * 1.1 + c('Cm') * 0.8 + r() * 0.2)),
    echoFeed: lerp(0.2, 0.62, c01(0.3 + c('Cl') * 1.1 + c('Fl') * 0.7 + (v('Rt') - 0.5) * 0.6)),
    pingpong: c('Ge') > 0.07 || c('Cl') > 0.2,
    // new in v=3
    breath: c01(c('Fl') * 1.0 + c('Cm') * 0.7 + c('Ed') * 0.5 - c('Ch') * 0.4 + r() * 0.2 - 0.05) * 0.6,
    breathQ: lerp(4, 22, c01(0.5 + c('Gl') + c('Ge') * 0.5 - c('Fl') * 0.5)),
    glide: fx > 0.6 ? lerp(0.025, 0.22, c01((fx - 0.6) / 0.4 + c('Fl') * 0.6)) : 0,
    stack: roam > 0.62 ? STACKS[lead] : [],
    gate: v('Rt') > 0.6 ? c01((v('Rt') - 0.6) * 2.5) * 0.85 : 0,
    gateRate: lerp(1.5, 8, c01(0.45 + c('Qk') * 0.9 + c('Ch') * 0.7 + c('Rs') * 0.4)),
    sweep: c01(c('Fl') * 1.0 + c('Rs') * 0.8 + c('Ch') * 0.3 + r() * 0.2 - 0.1) * 2400,
    sweepRate: lerp(0.05, 0.7, c01(0.4 + c('Ch') * 1.0 + c('Rs') * 0.6 - c('Cm') * 0.8)),
    reg: c('L') > 0.18 && (c('Gl') > 0.05 || c('Cl') > 0.1) ? 12 : c('L') < -0.15 && (c('Wm') > 0.05 || c('Bu') > 0.12 || c('Cm') > 0.15) ? -12 : 0,
    scale: SCALES[lead][warm ? 0 : 1]
  };
  if (eng === 'fm') {
    // whole-number ratios sound like keys and organs; the others like bells and struck metal
    const harmonicFm = c('Ge') + c('Cm') * 0.5 > c('Gl') + r() * 0.1;
    P.fmRatio = harmonicFm ? [1, 2, 3, 4][Math.floor(rand() * 4)] : [1.41, 2.76, 3.5, 4.2, 5.4][Math.floor(rand() * 5)];
    P.fmIndex = lerp(0.4, 7, c01(0.35 + c('Ch') * 1.0 + c('L') * 0.5 + c('Cl') * 0.6 + r() * 0.2));
    P.fmDecay = lerp(0.06, 1.8, c01(0.4 + c('Cm') * 1.2 + c('Gl') * 0.6 - c('Cl') * 1.2));
    P.fmHold = c01(0.25 + c('Fl') * 1.0 + c('Ch') * 0.6 - c('Cl') * 0.6);   // how much of the bend stays while held
    P.drive *= 0.5; P.unison = 1;
    P.cutoff = Math.max(P.cutoff, 1800); P.sustain = Math.max(P.sustain, 0.12);   // (its brightness comes from the bend, not the filter)
  } else if (eng === 'harmonic') {
    // sixteen overtones: their slope (dark or bright), how much of the even ones (none: hollow, like a clarinet), a
    // vowel-like hump somewhere among them, and for made, geometric leanings the organ's drawbars
    const tilt = lerp(0.6, 2.3, c01(0.5 - c('L') * 1.1 + c('Cm') * 1.0 + c('Wm') * 0.5)), even = c01(0.55 - c('Cm') * 1.6 + c('Ge') * 0.6 - c('Wm') * 0.3 + r() * 0.3);
    const fN = lerp(2, 10, c01(0.5 + c('L') * 1.1 - c('Wm') * 0.8 + c('Sa') * 0.4 + r() * 0.3)), fG = c01(c('Fl') * 1.5 + c('Gl') * 0.8 + r() * 0.3) * 3;
    const organ = c01(c('Ge') * 1.5 + c('Mk') * 1.2 + r() * 0.2 - 0.1);
    P.harm = Array.from({length: 16}, (_, i) => {
      const n = i + 1, a = Math.pow(n, -tilt) * (n % 2 ? 1 : even) * (1 + fG * Math.exp(-((n - fN) ** 2) / 3)) * (1 + organ * ([1, 2, 3, 4, 6, 8].includes(n) ? 1.5 : 0));
      return Math.round(a * 1000) / 1000;
    });
    P.unison = c('Fl') > 0.15 ? 3 : 1; P.spread = Math.min(P.spread, 12);
  }
  if (ver >= 4) {
    // (links v=4) what the pictures were of: vast views make a big far room and close-ups a dry, near sound; night
    // makes it darker and longer; moving things quicker (faster wobble, quicker pulse, sharper start); living things
    // breathe and waver
    const zm = c('Zm'), nt = c('Nt'), mo = c('Mo'), lv = c('Lv');
    P.room = clamp(P.room + (zm * 0.5 + nt * 0.25) * 0.6, 0, 0.7);
    P.roomSize = clamp(P.roomSize * (1 + zm * 0.9), 0.5, 7.5);
    P.cutoff = clamp(P.cutoff * Math.pow(2, -nt * 1.4), 250, 11000);
    P.release = clamp(P.release * (1 + nt * 0.8 - mo * 0.6), 0.05, 5.5);
    P.attack = clamp(P.attack * (1 - mo * 1.2), 0.002, 2);
    P.lfoRate = clamp(P.lfoRate * (1 + mo * 1.1), 0.1, 9);
    P.gateRate = clamp(P.gateRate * (1 + mo * 0.8), 1, 10);
    P.vibrato = clamp(P.vibrato + lv * 16, 0, 26);
    P.breath = c01(P.breath + lv * 0.25 + zm * 0.1);
    P.breathQ = P.breathQ || 10;
  }
  // short, single, unsaturated sounds carry less energy than held, driven, doubled ones: even them out
  P.level = clamp(1.6 - 0.7 * P.sustain - 0.5 * P.drive + (P.unison === 1 ? 0.3 : 0) + 0.6 * Math.min(P.attack, 1) + (P.cutoff < 1200 ? 0.3 : 0)
    - (P.stack.length ? 0.25 * P.stack.length : 0) + (eng === 'fm' ? 0.35 : 0), 0.7, 2.6);
  const kind = eng === 'fm' ? (P.fmRatio % 1 ? 'bells' : 'keys') : eng === 'harmonic' ? (P.harm[1] < 0.05 ? 'reed' : 'organ')
    : P.sustain < 0.3 ? 'pluck' : P.attack > 0.35 ? 'pad' : P.drive > 0.4 ? 'lead' : 'strings';
  P.name = MOOD_WORD[lead] + ' ' + kind;
  return P;
}

function create(ac, P, dest) {
  dest = dest || ac.destination;
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  // ---------- the shared parts: drive, room, echo, a gentle limiter ----------
  const out = ac.createGain(); out.gain.value = 0.9 * (P.level || 1);
  const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4; comp.attack.value = 0.005; comp.release.value = 0.2;
  out.connect(comp).connect(dest);
  // an ear on the finished sound (after the room and the echo), so the picture can move with what is heard
  const ear = ac.createAnalyser(); ear.fftSize = 2048; ear.smoothingTimeConstant = 0.5; comp.connect(ear);
  const wave = new Float32Array(ear.fftSize), spec = new Float32Array(ear.frequencyBinCount);
  const bus = ac.createGain(); bus.gain.value = 1;
  let pre = bus;
  const stoppers = [];   // shared sources to stop on close
  // (v=3) the pulse: the whole sound chopped in time, softly (a square wave smoothed into a gentle on-off), before
  // the room and the echo so those carry on smoothly through the gaps
  if (P.gate > 0.02) {
    const gateG = ac.createGain(); gateG.gain.value = 1 - P.gate / 2;
    const sq = ac.createOscillator(); sq.type = 'square'; sq.frequency.value = P.gateRate;
    const soft = ac.createBiquadFilter(); soft.type = 'lowpass'; soft.frequency.value = Math.max(12, P.gateRate * 4);
    const depth = ac.createGain(); depth.gain.value = P.gate / 2;
    sq.connect(soft).connect(depth).connect(gateG.gain); sq.start(); stoppers.push(sq);
    bus.connect(gateG); pre = gateG;
  }
  if (P.drive > 0.05) {
    const sh = ac.createWaveShaper(), n = 1024, k = 1 + P.drive * 5, curve = new Float32Array(n);
    for (let i = 0; i < n; i++) { const x = i / (n - 1) * 2 - 1; curve[i] = Math.tanh(k * x) / Math.tanh(k); }
    sh.curve = curve; sh.oversample = '2x'; pre.connect(sh); pre = sh;
  }
  // (v=3) a tone built from its overtones, and noise for the breath
  const harmWave = P.harm ? ac.createPeriodicWave(new Float32Array(P.harm.length + 1), Float32Array.from([0, ...P.harm])) : null;
  let noise = null;
  if (P.breath > 0.02) {
    noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  // (v=3) the slow filter sweep, shared by every note
  let sweepG = null;
  if (P.sweep > 50) {
    const so = ac.createOscillator(); so.frequency.value = P.sweepRate; so.start(); stoppers.push(so);
    sweepG = ac.createGain(); sweepG.gain.value = P.sweep; so.connect(sweepG);
  }
  const dry = ac.createGain(); dry.gain.value = 1 - P.room * 0.4; pre.connect(dry).connect(out);
  // the room: a made-up impulse, noise fading away, darker for warm leanings
  if (P.room > 0.02) {
    const len = Math.floor(ac.sampleRate * P.roomSize), ir = ac.createBuffer(2, len, ac.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); let lp = 0; const a = 0.15 + P.roomDark * 0.75;
      for (let i = 0; i < len; i++) { lp = lp * a + (Math.random() * 2 - 1) * (1 - a); d[i] = lp * Math.pow(1 - i / len, 2.2) * (1 + a * 2); } }
    const conv = ac.createConvolver(); conv.buffer = ir;
    const send = ac.createGain(); send.gain.value = P.room * 1.6; pre.connect(send).connect(conv).connect(out);
  }
  // the echo: ping-pong for geometric and clustered leanings
  if (P.echo > 0.02) {
    const send = ac.createGain(); send.gain.value = P.echo;
    const dl = ac.createDelay(2), dr = ac.createDelay(2), fb = ac.createGain(), tone = ac.createBiquadFilter();
    dl.delayTime.value = P.echoTime; dr.delayTime.value = P.echoTime; fb.gain.value = P.echoFeed; tone.type = 'lowpass'; tone.frequency.value = 3200;
    const merge = ac.createChannelMerger(2);
    pre.connect(send).connect(tone).connect(dl);
    if (P.pingpong) { dl.connect(dr); dr.connect(fb).connect(dl); dl.connect(merge, 0, 0); dr.connect(merge, 0, 1); }
    else { dl.connect(fb).connect(dl); dl.connect(merge, 0, 0); dl.connect(merge, 0, 1); }
    merge.connect(out);
  }
  // ---------- what every note shares: pitch bend, vibrato, tremolo (the mod keys deepen both) ----------
  const bend = ac.createConstantSource(); bend.offset.value = 0; bend.start();
  const lfo = ac.createOscillator(); lfo.frequency.value = P.lfoRate; lfo.start();
  const vib = ac.createGain(); vib.gain.value = P.vibrato; lfo.connect(vib);
  const trem = ac.createGain(); trem.gain.value = P.tremolo * 0.5; lfo.connect(trem);
  let mod = 0;

  const voices = new Map();   // midi -> voice
  let order = [];
  function voiceOn(m, vel, from) {
    const t = ac.currentTime, reg = P.reg || 0, f = mtof(m + reg), vv = clamp(vel / 127, 0.05, 1);
    // (v=3, glide) the note slides in from the last one played
    const f0 = P.glide && from !== undefined && from !== m ? mtof(from + reg) : 0;
    const amp = ac.createGain(); amp.gain.value = 0;
    const tremG = ac.createGain(); tremG.gain.value = 1 - P.tremolo * 0.5; trem.connect(tremG.gain);
    const filt = ac.createBiquadFilter(); filt.type = 'lowpass'; filt.Q.value = P.reso;
    filt.connect(amp).connect(tremG).connect(bus);
    if (sweepG) sweepG.connect(filt.detune);
    const oscs = [], off = (Math.random() * 2 - 1) * P.sparkle;
    const pitch = (prm, hz) => { if (f0) { prm.setValueAtTime(hz * f0 / f, t); prm.setTargetAtTime(hz, t, P.glide / 3); } else prm.value = hz; };
    const osc = (type, ratio, cents, gain) => {
      const o = ac.createOscillator(), g = ac.createGain();
      if (type === 'harmonic' && harmWave) o.setPeriodicWave(harmWave); else o.type = type === 'harmonic' || type === 'fm' ? 'sine' : type;
      pitch(o.frequency, f * ratio); o.detune.value = cents + off;
      bend.connect(o.detune); vib.connect(o.detune);
      g.gain.value = gain; o.connect(g).connect(filt); o.start(t); oscs.push(o);
      if (type === 'fm') {
        // a second sine bends this one's pitch: a lot at the strike, settling to some while held
        const mo = ac.createOscillator(), mg = ac.createGain(), mf = f * ratio * P.fmRatio, top = P.fmIndex * mf * (0.4 + 0.6 * vv);
        pitch(mo.frequency, mf); mo.detune.value = cents + off; bend.connect(mo.detune); vib.connect(mo.detune);
        mg.gain.setValueAtTime(top, t); mg.gain.setTargetAtTime(top * P.fmHold, t + 0.005, P.fmDecay / 3);
        mo.connect(mg).connect(o.frequency); mo.start(t); oscs.push(mo);
      }
    };
    const n = P.unison, each = 1 / Math.sqrt(n), main = P.engine === 'fm' ? 'fm' : P.engine === 'harmonic' ? 'harmonic' : null;
    for (let i = 0; i < n; i++) {
      const d = n > 1 ? (i - (n - 1) / 2) / ((n - 1) / 2) * P.spread : 0;
      if (main) { osc(main, 1, d, each * 0.5); continue; }
      osc(P.waveA, 1, d, each * (1 - P.mixB) * 0.5);
      if (P.mixB > 0.04) osc(P.waveB, 1, -d * 0.7, each * P.mixB * 0.5);
    }
    // (v=3, chords) each key plays a small stack above itself
    for (const s of P.stack || []) osc(main || P.waveA, Math.pow(2, s / 12), 0, 0.5 * (s > 12 ? 0.3 : 0.45));
    // (v=3, breath) noise tuned to the note, under it
    if (noise) {
      const src = ac.createBufferSource(), bp = ac.createBiquadFilter(), g = ac.createGain();
      src.buffer = noise; src.loop = true; bp.type = 'bandpass'; bp.Q.value = P.breathQ; pitch(bp.frequency, f * (P.engine === 'fm' ? 1 : 2));
      g.gain.value = P.breath * Math.sqrt(P.breathQ) * 0.9; src.connect(bp).connect(g).connect(amp); src.start(t, Math.random() * 1.5); oscs.push(src);
    }
    if (P.shimmer > 0.02) osc('sine', 2, 3, P.shimmer * 0.5);
    if (P.sub > 0.02) osc('sine', 0.5, 0, P.sub * 0.6);
    if (P.fifth > 0.02) osc(P.waveA === 'sine' ? 'sine' : 'triangle', 1.5, 0, P.fifth * 0.5);
    // loudness: attack, then decay to the sustain level
    const peak = 0.22 * (0.35 + 0.65 * vv);
    amp.gain.setValueAtTime(0, t);
    amp.gain.linearRampToValueAtTime(peak, t + P.attack);
    amp.gain.setTargetAtTime(peak * Math.max(P.sustain, 0.0001), t + P.attack, P.decay / 3);
    // the filter opens with each note (more for harder notes) and settles; higher notes a little brighter
    const base = clamp(P.cutoff * Math.pow(2, (m - 60) / 24), 60, 16000), top = clamp(base * Math.pow(2, P.envOct * (0.4 + 0.6 * vv)), 60, 18000);
    filt.frequency.setValueAtTime(base, t);
    filt.frequency.linearRampToValueAtTime(top, t + Math.max(0.004, P.attack * 0.6));
    filt.frequency.setTargetAtTime(base * (1 + P.sustain * 0.6), t + P.attack, P.decay / 2.5);
    return {amp, filt, oscs, tremG, held: true, sustained: false, peak};
  }
  function voiceOff(V) {
    const t = ac.currentTime;
    V.amp.gain.cancelScheduledValues(t); V.amp.gain.setValueAtTime(V.amp.gain.value, t);
    V.amp.gain.setTargetAtTime(0, t, Math.max(0.02, P.release / 4));
    const end = t + P.release * 1.6 + 0.1;
    V.oscs.forEach(o => { try { o.stop(end); } catch (e) {} });
    setTimeout(() => { try { trem.disconnect(V.tremG.gain); } catch (e) {} if (sweepG) try { sweepG.disconnect(V.filt.detune); } catch (e) {} V.tremG.disconnect(); }, (end - t) * 1000 + 200);
  }
  let sustainOn = false, bendNow = 0, lastOn = null;
  // What is sounding right now, measured from the audio itself: how loud (level), how much of it is low, middle and
  // high, how bright (the spectrum's centre of weight), plus the notes held, the last note struck, the bend and mod.
  // All 0..1 except pitch (a MIDI note number, the held notes' average, or the last one while it rings out).
  function listen() {
    ear.getFloatTimeDomainData(wave);
    let ss = 0; for (let i = 0; i < wave.length; i++) ss += wave[i] * wave[i];
    const rms = Math.sqrt(ss / wave.length), level = clamp((20 * Math.log10(rms + 1e-9) + 54) / 44, 0, 1);
    ear.getFloatFrequencyData(spec);
    const hz = ac.sampleRate / ear.fftSize;
    let lo = 0, mid = 0, hi = 0, tot = 0, cw = 0;
    for (let i = 1; i < spec.length; i++) {
      const f = i * hz; if (f > 12000) break;
      const p = Math.pow(10, spec[i] / 10); tot += p; cw += p * Math.log2(f / 60);
      if (f < 260) lo += p; else if (f < 2000) mid += p; else hi += p;
    }
    const held = [...voices.keys()];
    return {level, low: tot ? lo / tot : 0, mid: tot ? mid / tot : 0, high: tot ? hi / tot : 0,
      bright: tot ? clamp(cw / tot / 7.6, 0, 1) : 0,
      pitch: held.length ? held.reduce((s, m) => s + m, 0) / held.length : lastOn ? lastOn.m : 60,
      notes: held.length, last: lastOn, bend: bendNow, mod};
  }
  const api = {
    patch: P, listen,
    noteOn(m, vel = 96) {
      if (ac.state === 'suspended' && !('length' in ac)) ac.resume();   // (not for an offline render)
      if (voices.has(m)) { voiceOff(voices.get(m)); voices.delete(m); order = order.filter(x => x !== m); }
      while (order.length >= 12) { const old = order.shift(); voiceOff(voices.get(old)); voices.delete(old); }
      const from = lastOn && ac.currentTime - lastOn.at < 3 ? lastOn.m : undefined;   // (for the glide)
      voices.set(m, voiceOn(m, vel, from)); order.push(m);
      lastOn = {m, vel, at: ac.currentTime, n: (lastOn ? lastOn.n : 0) + 1};
    },
    noteOff(m) {
      const V = voices.get(m); if (!V) return;
      if (sustainOn) { V.sustained = true; return; }
      voiceOff(V); voices.delete(m); order = order.filter(x => x !== m);
    },
    sustain(on) {
      sustainOn = on;
      if (!on) for (const [m, V] of [...voices]) if (V.sustained) { voiceOff(V); voices.delete(m); order = order.filter(x => x !== m); }
    },
    bend(semis) { bendNow = semis; bend.offset.setTargetAtTime(semis * 100, ac.currentTime, 0.04); },
    mod(x) {   // 0..1: deeper vibrato and tremolo, like a mod wheel
      mod = clamp(x, 0, 1);
      vib.gain.setTargetAtTime(P.vibrato + mod * 38, ac.currentTime, 0.08);
      trem.gain.setTargetAtTime(P.tremolo * 0.5 + mod * 0.18, ac.currentTime, 0.08);
    },
    allOff() { for (const V of voices.values()) voiceOff(V); voices.clear(); order = []; sustainOn = false; },
    close() { api.allOff(); setTimeout(() => { try { out.disconnect(); bend.stop(); lfo.stop(); stoppers.forEach(s => s.stop()); } catch (e) {} }, (P.release * 1.6 + P.roomSize + 0.5) * 1000); }
  };
  return api;
}
return {design, create};
})();
