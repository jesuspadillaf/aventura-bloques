// Sonido 100% generado con Web Audio: efectos y una polka tex-mex original (acordeón, guitarrón y maracas).
let ctx = null, master = null, sfxBus = null, musBus = null;
let muted = false;
try { muted = localStorage.getItem('muted') === '1'; } catch (e) { /* sin guardado */ }

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = muted ? 0 : 0.9; master.connect(ctx.destination);
    sfxBus = ctx.createGain(); sfxBus.gain.value = 0.7; sfxBus.connect(master);
    musBus = ctx.createGain(); musBus.gain.value = 0.35; musBus.connect(master);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

// iOS/Safari solo permite sonido después de un toque: se activa al primer gesto.
export function unlockAudio() {
  const go = () => { ensure(); };
  ['pointerdown', 'touchend', 'keydown', 'mousedown'].forEach((t) => window.addEventListener(t, go, { passive: true }));
}

function tone(freq, dur, { type = 'sine', vol = 0.3, slideTo = null, delay = 0, bus = null } = {}) {
  const c = ensure(); if (!c) return;
  const t = c.currentTime + delay;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(bus || sfxBus);
  o.start(t); o.stop(t + dur + 0.05);
}

let noiseBuf = null;
function noise(dur, { vol = 0.2, hp = 3000, delay = 0, bus = null } = {}) {
  const c = ensure(); if (!c) return;
  if (!noiseBuf) {
    noiseBuf = c.createBuffer(1, c.sampleRate * 0.5, c.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const t = c.currentTime + delay;
  const s = c.createBufferSource(); s.buffer = noiseBuf;
  const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp;
  const g = c.createGain();
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(bus || sfxBus);
  s.start(t); s.stop(t + dur + 0.02);
}

const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
let lastStep = 0;

export const sfx = {
  jump() { tone(330, 0.22, { type: 'square', vol: 0.12, slideTo: 760 }); },
  land() { tone(140, 0.12, { type: 'sine', vol: 0.25, slideTo: 60 }); noise(0.08, { vol: 0.08, hp: 800 }); },
  step() {
    const n = performance.now(); if (n - lastStep < 120) return; lastStep = n;
    noise(0.05, { vol: 0.07, hp: 1500 }); tone(110 + Math.random() * 30, 0.05, { type: 'triangle', vol: 0.06 });
  },
  pop() { tone(520, 0.1, { type: 'triangle', vol: 0.22, slideTo: 880 }); },
  coin() { tone(988, 0.1, { type: 'square', vol: 0.12 }); tone(1319, 0.3, { type: 'square', vol: 0.12, delay: 0.09 }); },
  bark() {
    [0, 0.17].forEach((d) => { tone(420, 0.12, { type: 'sawtooth', vol: 0.16, slideTo: 210, delay: d }); noise(0.06, { vol: 0.06, hp: 1200, delay: d }); });
  },
  oops() { tone(392, 0.16, { type: 'triangle', vol: 0.18, slideTo: 330 }); tone(330, 0.22, { type: 'triangle', vol: 0.15, slideTo: 262, delay: 0.14 }); },
  ding() { tone(784, 0.5, { type: 'sine', vol: 0.2 }); tone(1175, 0.7, { type: 'sine', vol: 0.12, delay: 0.08 }); },
  fanfare() { [67, 71, 74, 79].forEach((m, i) => tone(hz(m), 0.28, { type: 'square', vol: 0.1, delay: i * 0.09 })); },
};

// ---------- Polka tex-mex original: 2/4, sol mayor, 8 compases ----------
const CHORDS = {
  G: { bass: [43, 50], stab: [55, 59, 62] },
  D: { bass: [38, 45], stab: [57, 62, 66] },
  C: { bass: [36, 43], stab: [55, 60, 64] },
};
const PROG = ['G', 'G', 'D', 'D', 'G', 'C', 'D', 'G'];
const MELODY = [
  [74, 71, 67, 71], [74, 79, 76, 74], [78, 81, 78, 74], [81, 78, 76, 74],
  [71, 74, 79, 74], [72, 76, 79, 76], [78, 74, 69, 74], [74, 71, 67, null],
];
const EIGHTH = 0.19; // segundos por corchea (~158 corcheas/min: polka alegre)

let timer = null, nextT = 0, step = 0, loopsLeft = 0, playing = false;
let accordionGain = null;

function accordion(m, t, dur) {
  const c = ctx;
  const g = c.createGain(); const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2400;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.02);
  g.gain.setValueAtTime(0.16, t + dur * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  [-7, 7].forEach((det) => {
    const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(m); o.detune.value = det;
    const lfo = c.createOscillator(); const lg = c.createGain(); lfo.frequency.value = 5.5; lg.gain.value = 5;
    lfo.connect(lg); lg.connect(o.detune); lfo.start(t); lfo.stop(t + dur + 0.05);
    o.connect(f); o.start(t); o.stop(t + dur + 0.05);
  });
  f.connect(g); g.connect(accordionGain);
}

function scheduleStep(t) {
  const bar = Math.floor(step / 4) % 8, beat = step % 4;
  const ch = CHORDS[PROG[bar]];
  if (beat === 0) tone(hz(ch.bass[0]), EIGHTH * 1.6, { type: 'triangle', vol: 0.45, delay: t - ctx.currentTime, bus: musBus });
  if (beat === 2) tone(hz(ch.bass[1]), EIGHTH * 1.6, { type: 'triangle', vol: 0.4, delay: t - ctx.currentTime, bus: musBus });
  if (beat === 1 || beat === 3) ch.stab.forEach((m) => tone(hz(m), EIGHTH * 0.8, { type: 'square', vol: 0.05, delay: t - ctx.currentTime, bus: musBus }));
  noise(0.04, { vol: beat % 2 ? 0.06 : 0.035, hp: 6000, delay: t - ctx.currentTime, bus: musBus }); // maracas
  const mel = MELODY[bar][beat];
  if (mel != null) accordion(mel, t, EIGHTH * 0.95);
  step++;
  if (step % 32 === 0) {
    loopsLeft--;
    if (loopsLeft <= 0) { stopMusic(true); }
  }
}

function tick() {
  if (!playing) return;
  while (nextT < ctx.currentTime + 0.25) { scheduleStep(nextT); nextT += EIGHTH; if (!playing) break; }
}

/** Empieza la música. loops = veces que repite la melodía (Infinity = hasta apagarla). */
export function startMusic(loops = 3) {
  const c = ensure(); if (!c) return;
  loopsLeft = loops;
  if (playing) return;
  accordionGain = c.createGain(); accordionGain.connect(musBus);
  musBus.gain.cancelScheduledValues(c.currentTime); musBus.gain.setValueAtTime(0.35, c.currentTime);
  playing = true; step = 0; nextT = c.currentTime + 0.05;
  timer = setInterval(tick, 50);
  sfx.fanfare();
  tick();
}

export function stopMusic(fade = false) {
  if (!playing) return;
  playing = false; clearInterval(timer); timer = null;
  if (fade && ctx) { musBus.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.4); }
  else if (ctx) { musBus.gain.setValueAtTime(0.0001, ctx.currentTime); }
}

export const isMusicPlaying = () => playing;

export function toggleMusic() { if (playing) { stopMusic(); return false; } startMusic(Infinity); return true; }

export function setMuted(m) {
  muted = m;
  try { localStorage.setItem('muted', m ? '1' : '0'); } catch (e) { /* sin guardado */ }
  if (master) master.gain.value = m ? 0 : 0.9;
}
export const isMuted = () => muted;
