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

function design(p) {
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
  if (P.drive > 0.05) {
    const sh = ac.createWaveShaper(), n = 1024, k = 1 + P.drive * 5, curve = new Float32Array(n);
    for (let i = 0; i < n; i++) { const x = i / (n - 1) * 2 - 1; curve[i] = Math.tanh(k * x) / Math.tanh(k); }
    sh.curve = curve; sh.oversample = '2x'; bus.connect(sh); pre = sh;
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
  function voiceOn(m, vel) {
    const t = ac.currentTime, f = mtof(m), vv = clamp(vel / 127, 0.05, 1);
    const amp = ac.createGain(); amp.gain.value = 0;
    const tremG = ac.createGain(); tremG.gain.value = 1 - P.tremolo * 0.5; trem.connect(tremG.gain);
    const filt = ac.createBiquadFilter(); filt.type = 'lowpass'; filt.Q.value = P.reso;
    filt.connect(amp).connect(tremG).connect(bus);
    const oscs = [], off = (Math.random() * 2 - 1) * P.sparkle;
    const osc = (type, ratio, cents, gain) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.value = f * ratio; o.detune.value = cents + off;
      bend.connect(o.detune); vib.connect(o.detune);
      g.gain.value = gain; o.connect(g).connect(filt); o.start(t); oscs.push(o);
    };
    const n = P.unison, each = 1 / Math.sqrt(n);
    for (let i = 0; i < n; i++) {
      const d = n > 1 ? (i - (n - 1) / 2) / ((n - 1) / 2) * P.spread : 0;
      osc(P.waveA, 1, d, each * (1 - P.mixB) * 0.5);
      if (P.mixB > 0.04) osc(P.waveB, 1, -d * 0.7, each * P.mixB * 0.5);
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
    setTimeout(() => { try { trem.disconnect(V.tremG.gain); } catch (e) {} V.tremG.disconnect(); }, (end - t) * 1000 + 200);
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
      voices.set(m, voiceOn(m, vel)); order.push(m);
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
    close() { api.allOff(); setTimeout(() => { try { out.disconnect(); bend.stop(); lfo.stop(); } catch (e) {} }, (P.release * 1.6 + P.roomSize + 0.5) * 1000); }
  };
  return api;
}
return {design, create};
})();
