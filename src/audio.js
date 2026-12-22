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
  bombo() { tone(95, 0.22, { type: 'sine', vol: 0.55, slideTo: 48 }); noise(0.06, { vol: 0.12, hp: 700 }); },
  redoble() { [0, 0.09, 0.18, 0.27, 0.36].forEach((d) => { tone(110, 0.1, { type: 'sine', vol: 0.4, slideTo: 60, delay: d }); noise(0.04, { vol: 0.08, hp: 900, delay: d }); }); tone(80, 0.35, { type: 'sine', vol: 0.6, slideTo: 40, delay: 0.5 }); },
  boing() { tone(220, 0.25, { type: 'triangle', vol: 0.2, slideTo: 660 }); },
  fanfare() { [67, 71, 74, 79].forEach((m, i) => tone(hz(m), 0.28, { type: 'square', vol: 0.1, delay: i * 0.09 })); },
};

// ---------- Música original: polka tex-mex (2/4) y cueca chilena (6/8) ----------
const STYLES = {
  polka: {
    eighth: 0.19, per: 4, bars: 8,
    chords: { G: { bass: [43, 50], stab: [55, 59, 62] }, D: { bass: [38, 45], stab: [57, 62, 66] }, C: { bass: [36, 43], stab: [55, 60, 64] } },
    prog: ['G', 'G', 'D', 'D', 'G', 'C', 'D', 'G'],
    melody: [[74, 71, 67, 71], [74, 79, 76, 74], [78, 81, 78, 74], [81, 78, 76, 74], [71, 74, 79, 74], [72, 76, 79, 76], [78, 74, 69, 74], [74, 71, 67, null]],
  },
  // Cueca original en re mayor (6/8): guitarra rasgueada, bajo, bombo y palmas. No copia ninguna canción existente.
  cueca: {
    eighth: 0.165, per: 6, bars: 8,
    chords: { D: { bass: [38, 45], stab: [62, 66, 69] }, A: { bass: [33, 40], stab: [61, 64, 69] }, G: { bass: [43, 50], stab: [62, 67, 71] } },
    prog: ['D', 'D', 'A', 'A', 'D', 'G', 'A', 'D'],
    melody: [[78, 76, 74, 76, 74, 69], [74, 76, 78, 81, 78, null], [73, 76, 81, 78, 76, 73], [76, 73, 69, 73, null, null], [74, 78, 81, 78, 74, 69], [71, 74, 79, 78, 74, 71], [73, 76, 78, 76, 73, 69], [74, 69, 66, 62, null, null]],
  },
};
STYLES.joropo = {
  // Joropo original en la menor (6/8): arpa, cuatro y maracas. No copia ninguna canción existente.
  eighth: 0.15, per: 6, bars: 8, pluck: true,
  chords: { Am: { bass: [33, 40], stab: [57, 60, 64] }, E: { bass: [40, 47], stab: [56, 59, 64] }, Dm: { bass: [38, 45], stab: [57, 62, 65] } },
  prog: ['Am', 'Am', 'E', 'E', 'Am', 'Dm', 'E', 'Am'],
  melody: [[76, 72, 69, 72, 76, 81], [79, 76, 72, 76, 72, 69], [71, 68, 71, 74, 76, null], [74, 71, 68, 71, 68, null], [69, 72, 76, 81, 76, 72], [74, 77, 81, 77, 74, 69], [71, 74, 76, 80, 76, 74], [81, 76, 72, 69, null, null]],
};
STYLES.tarantella = {
  // Tarantela original en la menor (6/8, rápida): mandolina, bajo y pandero. No copia ninguna canción existente.
  eighth: 0.105, per: 6, bars: 8, pluck: true,
  chords: { Am: { bass: [33, 40], stab: [57, 60, 64] }, E: { bass: [40, 47], stab: [56, 59, 64] }, Dm: { bass: [38, 45], stab: [57, 62, 65] } },
  prog: ['Am', 'Am', 'Dm', 'E', 'Am', 'Dm', 'E', 'Am'],
  melody: [[81, 79, 81, 84, 81, 79], [77, 76, 77, 81, 77, 76], [74, 77, 81, 77, 74, 77], [76, 80, 83, 80, 76, 80], [81, 84, 88, 84, 81, 79], [77, 81, 86, 81, 77, 74], [76, 80, 83, 88, 83, 80], [81, 76, 72, 69, null, null]],
};
STYLES.bluegrass = {
  // Bluegrass original en sol mayor (4/4, alegre): banjo, bajo y rasgueo. No copia ninguna canción existente.
  eighth: 0.125, per: 8, bars: 8, pluck: true,
  chords: { G: { bass: [43, 50], stab: [55, 59, 62] }, C: { bass: [48, 55], stab: [55, 60, 64] }, D: { bass: [50, 57], stab: [54, 57, 62] } },
  prog: ['G', 'G', 'C', 'G', 'G', 'C', 'D', 'G'],
  melody: [[86, 83, 79, 83, 86, 88, 86, null], [83, 79, 76, 79, 83, 86, 83, null], [84, 88, 91, 88, 84, 79, 84, null], [83, 86, 79, 83, 86, 83, 79, null],
    [86, 88, 91, 88, 86, 83, 86, null], [84, 81, 84, 88, 84, 81, 79, null], [81, 86, 90, 86, 81, 78, 81, null], [79, 83, 86, 91, 86, 83, 79, null]],
};
// Estilos originales de los demás mundos: bassAt/stabAt/tickAt dicen en qué golpes del compás suena cada cosa.
const soft = (eighth, per, chords, prog, melody, bassAt, stabAt, tickAt, extra = {}) => Object.assign({ eighth, per, bars: 8, pluck: true, chords, prog, melody, bassAt, stabAt, tickAt }, extra);
const AM = { Am: { bass: [45, 52], stab: [57, 60, 64] }, Dm: { bass: [38, 45], stab: [57, 62, 65] }, E: { bass: [40, 47], stab: [56, 59, 64] } };
const CM = { C: { bass: [48, 55], stab: [55, 60, 64] }, F: { bass: [41, 48], stab: [57, 60, 65] }, G: { bass: [43, 50], stab: [55, 59, 62] } };
const DR = { D: { bass: [38, 45], stab: [50, 57, 62] } };
const bars = (p) => [p[0], p[1], p[2], p[3], p[0], p[1], p[4], p[5]];
STYLES.pasodoble = soft(0.16, 4, AM, ['Am', 'Am', 'E', 'Am', 'Dm', 'Am', 'E', 'Am'], bars([[76, 77, 76, 72], [69, null, 72, 76], [80, 83, 80, 76], [81, null, null, null], [77, 76, 74, 71], [69, null, null, null]]), [0, 2], [1, 3], [0, 1, 2, 3]);
STYLES.samba = soft(0.13, 8, CM, ['C', 'C', 'G', 'C', 'C', 'F', 'G', 'C'], bars([[76, null, 79, 76, null, 79, 81, null], [84, null, 81, 79, null, 76, 72, null], [74, null, 77, 79, null, 83, 79, null], [76, null, 72, null, 76, 79, null, null], [81, null, 77, 81, null, 84, 83, null], [84, null, null, null, 79, null, null, null]]), [0, 3, 4, 7], [2, 5], [0, 1, 2, 3, 4, 5, 6, 7]);
STYLES.musette = soft(0.2, 6, CM, ['C', 'C', 'G', 'G', 'F', 'C', 'G', 'C'], bars([[76, null, 79, 84, null, 83], [81, null, 79, 76, null, null], [74, null, 77, 83, null, 81], [79, null, 77, 74, null, null], [81, 84, 81, 77, null, 81], [84, null, null, null, null, null]]), [0], [2, 4], []);
STYLES.pentatonica = soft(0.22, 4, CM, ['C', 'C', 'G', 'C', 'C', 'F', 'G', 'C'], bars([[84, 86, 88, 91], [88, null, 86, 84], [81, 84, 86, 81], [84, null, null, null], [91, 93, 91, 88], [86, 84, null, null]]), [0], [2], [3]);
STYLES.oud = soft(0.17, 8, AM, ['Am', 'Am', 'E', 'Am', 'Dm', 'Am', 'E', 'Am'], bars([[69, 70, 73, 74, 76, null, 74, 73], [70, null, 69, null, 73, 74, null, null], [76, 77, 76, 74, 73, null, 70, null], [69, null, null, null, 69, 70, 69, null], [74, 76, 77, 80, 81, null, 77, 76], [73, 70, 69, null, null, null, null, null]]), [0, 3, 6], [], [0, 2, 3, 4, 6]);
STYLES.raga = soft(0.18, 8, DR, ['D', 'D', 'D', 'D', 'D', 'D', 'D', 'D'], bars([[74, null, 76, 78, 81, null, 78, 76], [74, null, null, 69, 74, null, null, null], [78, 81, 83, 81, 85, 86, null, null], [83, 81, 78, 76, 74, null, null, null], [86, 85, 83, 81, 78, 81, 76, null], [74, null, null, null, null, null, null, null]]), [0, 4], [2, 6], [0, 3, 4, 6, 7]);
STYLES.outback = soft(0.16, 8, CM, ['C', 'C', 'F', 'C', 'C', 'F', 'G', 'C'], bars([[72, null, 76, 79, 81, null, 79, null], [76, 74, 72, null, 67, null, 72, null], [77, null, 81, 84, 81, null, 77, null], [76, null, 79, null, 72, null, null, null], [83, 81, 79, 77, 79, null, 74, null], [72, null, null, null, 84, null, null, null]]), [0, 4], [2, 6], [1, 3, 5, 7]);
let style = STYLES.polka, styleName = 'polka';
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
  const E = style.eighth, per = style.per, bar = Math.floor(step / per) % style.bars, beat = step % per, d = t - ctx.currentTime;
  const ch = style.chords[style.prog[bar]];
  if (style.bassAt) {
    if (style.bassAt.includes(beat)) tone(hz(ch.bass[beat === 0 ? 0 : 1]), E * 2, { type: 'triangle', vol: 0.42, delay: d, bus: musBus });
    if (style.stabAt.includes(beat)) ch.stab.forEach((m, i) => tone(hz(m), E * 0.8, { type: 'triangle', vol: 0.06, delay: d + i * 0.01, bus: musBus }));
    if (style.tickAt.includes(beat)) noise(0.04, { vol: beat % 2 ? 0.035 : 0.07, hp: 6000, delay: d, bus: musBus });
  } else if (styleName === 'bluegrass') {
    if (beat % 4 === 0) tone(hz(ch.bass[0]), E * 3, { type: 'triangle', vol: 0.45, delay: d, bus: musBus });
    if (beat % 4 === 2) tone(hz(ch.bass[1]), E * 3, { type: 'triangle', vol: 0.4, delay: d, bus: musBus });
    if (beat % 2 === 1) ch.stab.forEach((m, i) => tone(hz(m), E * 0.7, { type: 'triangle', vol: 0.06, delay: d + i * 0.008, bus: musBus }));
    noise(0.03, { vol: beat % 2 ? 0.05 : 0.025, hp: 7000, delay: d, bus: musBus });
  } else if (styleName === 'joropo' || styleName === 'tarantella') {
    if (beat === 0 || beat === 3) tone(hz(ch.bass[beat === 0 ? 0 : 1]), E * 2.2, { type: 'triangle', vol: 0.45, delay: d, bus: musBus });          // bajo
    if (beat === 1 || beat === 2 || beat === 4 || beat === 5) ch.stab.forEach((m, i) => tone(hz(m), E * 0.6, { type: 'triangle', vol: 0.06, delay: d + i * 0.01, bus: musBus })); // cuatro
    noise(0.04, { vol: beat % 3 === 0 ? 0.08 : 0.04, hp: 6500, delay: d, bus: musBus });                                                                                       // maracas
  } else if (styleName === 'cueca') {
    if (beat === 0 || beat === 3) { tone(hz(ch.bass[beat === 0 ? 0 : 1]), E * 2.2, { type: 'triangle', vol: 0.45, delay: d, bus: musBus }); tone(70, 0.16, { type: 'sine', vol: 0.5, slideTo: 45, delay: d, bus: musBus }); } // bajo + bombo
    if (beat === 1 || beat === 2 || beat === 4 || beat === 5) ch.stab.forEach((m, i) => tone(hz(m), E * 0.7, { type: 'triangle', vol: 0.07, delay: d + i * 0.012, bus: musBus })); // guitarra rasgueada
    if (beat === 2 || beat === 5) noise(0.05, { vol: 0.09, hp: 2500, delay: d, bus: musBus }); // palmas
  } else {
    if (beat === 0) tone(hz(ch.bass[0]), E * 1.6, { type: 'triangle', vol: 0.45, delay: d, bus: musBus });
    if (beat === 2) tone(hz(ch.bass[1]), E * 1.6, { type: 'triangle', vol: 0.4, delay: d, bus: musBus });
    if (beat === 1 || beat === 3) ch.stab.forEach((m) => tone(hz(m), E * 0.8, { type: 'square', vol: 0.05, delay: d, bus: musBus }));
    noise(0.04, { vol: beat % 2 ? 0.06 : 0.035, hp: 6000, delay: d, bus: musBus }); // maracas
  }
  const mel = style.melody[bar][beat];
  if (mel != null) { if (style.pluck) { tone(hz(mel), E * 1.6, { type: 'triangle', vol: 0.2, delay: d, bus: musBus }); tone(hz(mel + 12), E * 0.8, { type: 'sine', vol: 0.07, delay: d, bus: musBus }); } else accordion(mel, t, E * 0.95); }
  step++;
  if (step % (per * style.bars) === 0) {
    loopsLeft--;
    if (loopsLeft <= 0) { stopMusic(true); }
  }
}

function tick() {
  if (!playing) return;
  while (nextT < ctx.currentTime + 0.25) { scheduleStep(nextT); nextT += style.eighth; if (!playing) break; }
}

/** Empieza la música. loops = veces que repite la melodía (Infinity = hasta apagarla). kind: 'polka', 'cueca' o 'joropo'. */
export function startMusic(loops = 3, kind = 'polka') {
  const c = ensure(); if (!c) return;
  loopsLeft = loops;
  if (playing) return;
  styleName = STYLES[kind] ? kind : 'polka'; style = STYLES[styleName];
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

export function toggleMusic(kind = 'polka') { if (playing) { stopMusic(); return false; } startMusic(Infinity, kind); return true; }

export function setMuted(m) {
  muted = m;
  try { localStorage.setItem('muted', m ? '1' : '0'); } catch (e) { /* sin guardado */ }
  if (master) master.gain.value = m ? 0 : 0.9;
}
export const isMuted = () => muted;
