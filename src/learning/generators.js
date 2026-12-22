// Generadores de retos. Cada uno recibe el grado (1-3) y el contexto { mode, lang } y devuelve un reto:
// { type:'choice'|'build', prompt:{es,en}, visual:html, read?:string|{es,en}, options:[{value,html}], answer,
//   help:{html?, text:{es,en}}, explain:{es,en} }
import * as ES from '../content/es.js';
import * as EN from '../content/en.js';

const C = { es: ES, en: EN };
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (a) => a[Math.floor(Math.random() * a.length)];
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = ri(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const T = (es, en) => ({ es, en });
const ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

/** Opciones numéricas: la respuesta + números cercanos (errores típicos). */
function numOptions(ans, deltas = [1, 2, 3, 10], min = 0, max = Infinity, n = 4) {
  const set = new Set([ans]);
  for (const d of shuffle(deltas)) {
    for (const v of shuffle([ans + d, ans - d])) { if (set.size < n && v >= min && v <= max) set.add(v); }
  }
  for (let k = 1; set.size < n && k < 60; k++) { for (const v of [ans + k, ans - k]) if (set.size < n && v >= min && v <= max) set.add(v); }
  return shuffle([...set]).map((v) => ({ value: v, html: String(v) }));
}

const blk = (n, cls = '') => Array.from({ length: n }, () => `<span class="blk ${cls}"></span>`).join('');
const grouped = (n, cls) => {
  let h = '';
  for (let i = 0; i < n; i += 5) h += `<span class="grp">${blk(Math.min(5, n - i), cls)}</span>`;
  return h;
};
const eq = (s) => `<div class="eq">${s}</div>`;
const fr = (n, d) => `<span class="frac"><b>${n}</b><i>${d}</i></span>`;
const bar = (n, d) => `<div class="fbar">${Array.from({ length: d }, (_, i) => `<span class="${i < n ? 'on' : ''}"></span>`).join('')}</div>`;
const fmt = (cents) => '$' + (cents / 100).toFixed(2);

// ---------- NIVEL A ----------

function contar(g) {
  if (g === 1) {
    const n = ri(2, 10), e = pick(['🍎', '⭐', '🐟', '🌺', '🥭', '🐚']);
    return {
      type: 'choice', prompt: T('¿Cuántos hay?', 'How many are there?'),
      visual: `<div class="emojis">${Array.from({ length: n }, () => `<span>${e}</span>`).join('')}</div>`,
      options: numOptions(n, [1, 2, 3], 1, 12), answer: n,
      help: { html: `<div class="emojis">${Array.from({ length: n }, (_, i) => `<span class="numd">${e}<small>${i + 1}</small></span>`).join('')}</div>`, text: T('Cuenta uno por uno. ¡Mira los números!', 'Count one by one. Look at the numbers!') },
      explain: T(`Hay ${n}.`, `There are ${n}.`),
    };
  }
  const step = g === 2 ? pick([2, 5]) : pick([2, 5, 10]);
  const maxStart = Math.floor(((g === 2 ? 30 : 100) - 4 * step) / step);
  const start = step * ri(0, maxStart);
  const seq = [0, 1, 2, 3, 4].map((i) => start + i * step);
  const hide = g === 2 ? 4 : ri(1, 3);
  const ans = seq[hide];
  const chips = (showSteps) => seq.map((v, i) => `${i && showSteps ? `<span class="arrow">+${step}</span>` : ''}<span class="chip ${i === hide ? 'q' : ''}">${i === hide ? '?' : v}</span>`).join('');
  return {
    type: 'choice',
    prompt: T(`Cuenta de ${step} en ${step}. ¿Qué número falta?`, `Count by ${step}s. Which number is missing?`),
    visual: `<div class="chips">${chips(false)}</div>`,
    read: T(seq.map((v, i) => (i === hide ? 'cuál' : v)).join(', '), seq.map((v, i) => (i === hide ? 'what' : v)).join(', ')),
    options: numOptions(ans, [step, 1, 2 * step, 10], 0, 100), answer: ans,
    help: { html: `<div class="chips">${chips(true)}</div>`, text: T(`Cada salto suma ${step}.`, `Each jump adds ${step}.`) },
    explain: T(`Sumamos ${step} cada vez, así que falta el ${ans}.`, `We add ${step} each time, so the missing number is ${ans}.`),
  };
}

function letras(g, ctx) {
  const L = ctx.lang, W = C[L].words, keys = Object.keys(W);
  if (g === 2) {
    // ¿Qué dibujo empieza con esta letra?
    let picks = [];
    for (const k of shuffle(keys)) { if (!picks.some((p) => W[p].w[0] === W[k].w[0])) picks.push(k); if (picks.length === 3) break; }
    const ans = pick(picks), letter = W[ans].w[0];
    return {
      type: 'choice', prompt: T('¿Qué dibujo empieza con esta letra?', 'Which picture starts with this letter?'),
      visual: `<div class="bigletter">${letter}</div>`, read: letter.toLowerCase() === letter ? letter : letter,
      options: picks.map((k) => ({ value: k, html: `<span class="big">${W[k].e}</span>` })), answer: ans,
      help: { html: `<div class="bigletter">${letter}</div><div class="names">${picks.map((k) => `<span>${W[k].e} ${W[k].w[0] === letter ? `<b class="hl">${W[k].w[0]}</b>${W[k].w.slice(1)}` : W[k].w}</span>`).join('')}</div>`, text: T('Mira con qué letra empieza cada palabra.', 'Look at the first letter of each word.') },
      explain: T(`${W[ans].w} empieza con ${letter}.`, `${W[ans].w} starts with ${letter}.`),
    };
  }
  const k = pick(keys), w = W[k].w;
  if (g === 1) {
    const L1 = w[0];
    const opts = shuffle([L1, ...shuffle(ALPHA.filter((x) => x !== L1)).slice(0, 3)]);
    return {
      type: 'choice', prompt: T('¿Con qué letra empieza esta palabra?', 'What letter does this word start with?'),
      visual: `<div class="wordcard"><span class="big">${W[k].e}</span><span class="word">${w}</span></div>`, read: w,
      options: opts.map((x) => ({ value: x, html: x })), answer: L1,
      help: { html: `<div class="wordcard"><span class="big">${W[k].e}</span><span class="word"><b class="hl">${w[0]}</b>${w.slice(1)}</span></div>`, text: T('La primera letra está resaltada.', 'The first letter is highlighted.') },
      explain: T(`${w} empieza con la letra ${L1}.`, `${w} starts with the letter ${L1}.`),
    };
  }
  // g3: ¿qué letra falta?
  const idx = ri(1, w.length - 1), miss = w[idx];
  const shown = w.split('').map((c, i) => (i === idx ? '_' : c)).join(' ');
  const opts = shuffle([miss, ...shuffle(ALPHA.filter((x) => x !== miss)).slice(0, 3)]);
  return {
    type: 'choice', prompt: T('¿Qué letra falta?', 'Which letter is missing?'),
    visual: `<div class="wordcard"><span class="big">${W[k].e}</span><span class="word">${shown}</span></div>`, read: w,
    options: opts.map((x) => ({ value: x, html: x })), answer: miss,
    help: { html: `<div class="wordcard"><span class="big">${W[k].e}</span><span class="word">${w.split('').map((c, i) => (i === idx ? `<b class="hl">_</b>` : c)).join(' ')}</span></div>`, text: T('Dilo despacio y escucha cada sonido.', 'Say it slowly and listen to each sound.') },
    explain: T(`Falta la ${miss}: ${w}.`, `The missing letter is ${miss}: ${w}.`),
  };
}

function palabras(g, ctx) {
  const L = ctx.lang, W = C[L].words;
  const lenOk = g === 1 ? (l) => l === 3 : g === 2 ? (l) => l === 4 : (l) => l >= 5;
  let keys = Object.keys(W).filter((k) => lenOk(W[k].w.length));
  if (!keys.length) keys = Object.keys(W);
  const k = pick(keys), w = W[k].w;
  const extra = g === 1 ? 0 : g === 2 ? 1 : 2;
  const letters = shuffle([...w.split(''), ...shuffle(ALPHA.filter((x) => !w.includes(x))).slice(0, extra)]);
  return {
    type: 'build', prompt: T('Forma la palabra tocando las letras.', 'Make the word by tapping the letters.'),
    visual: `<div class="wordcard"><span class="big">${W[k].e}</span></div>`, read: w,
    target: w, letters,
    help: { text: T('Te pongo la primera letra. ¡Sigue tú!', 'Here is the first letter. You go on!') },
    explain: T(`Se escribe ${w}.`, `It is spelled ${w}.`),
  };
}

function lectura(g, ctx) {
  const L = ctx.lang, P = pick(C[L].phrases[g]);
  const opts = shuffle([P.ok, ...P.wrong]);
  return {
    type: 'choice', prompt: T('Lee y toca el dibujo correcto.', 'Read and tap the right picture.'),
    visual: `<div class="sentence">${P.t}</div>`, read: P.t,
    options: opts.map((x) => ({ value: x, html: `<span class="big">${x}</span>` })), answer: P.ok,
    help: { html: `<div class="sentence words">${P.t.split(' ').map((x, i) => `<span class="w${i % 3}">${x}</span>`).join(' ')}</div>`, text: T('Lee palabra por palabra, despacito.', 'Read it word by word, nice and slow.') },
    explain: T(`Dice: «${P.t}»`, `It says: "${P.t}"`),
  };
}

function sumresta(g) {
  let a, b, c, op = '+', missing = false;
  if (g === 1) { if (Math.random() < 0.5) { a = ri(1, 9); b = ri(1, 10 - a); c = a + b; } else { a = ri(2, 10); b = ri(1, a); op = '-'; c = a - b; } }
  else if (g === 2) { if (Math.random() < 0.5) { a = ri(5, 14); b = ri(3, 20 - a); c = a + b; } else { a = ri(11, 20); b = ri(3, 9); op = '-'; c = a - b; } }
  else { a = ri(3, 12); c = ri(a + 2, 20); b = c - a; missing = true; op = Math.random() < 0.5 ? '+' : '-'; }
  let text, ans, readE, readN, helpH;
  if (!missing) {
    ans = op === '+' ? a + b : a - b;
    text = `${a} ${op === '+' ? '+' : '−'} ${b} = ?`;
    readE = `${a} ${op === '+' ? 'más' : 'menos'} ${b}`; readN = `${a} ${op === '+' ? 'plus' : 'minus'} ${b}`;
    helpH = op === '+' ? `<div class="blocks">${grouped(a, 'c1')}<span class="plus">+</span>${grouped(b, 'c2')}</div>`
      : `<div class="blocks">${grouped(a - b, 'c1')}${grouped(b, 'gone')}</div>`;
  } else if (op === '+') {
    ans = b; text = `${a} + ? = ${c}`; readE = `${a} más cuánto es ${c}`; readN = `${a} plus what makes ${c}`;
    helpH = `<div class="blocks">${grouped(a, 'c1')}<span class="plus">+</span>${grouped(b, 'c2 qb')}<span class="plus">=</span>${grouped(c, 'c3')}</div>`;
  } else {
    // c - ? = a  (a es el resultado)
    ans = c - a; b = ans; text = `${c} − ? = ${a}`; readE = `${c} menos cuánto es ${a}`; readN = `${c} minus what makes ${a}`;
    helpH = `<div class="blocks">${grouped(a, 'c1')}${grouped(ans, 'gone')}</div>`;
  }
  const full = !missing ? (op === '+' ? `${a} + ${b} = ${ans}` : `${a} − ${b} = ${ans}`) : (op === '+' ? `${a} + ${ans} = ${c}` : `${c} − ${ans} = ${a}`);
  return {
    type: 'choice', prompt: T('Resuelve.', 'Solve it.'), visual: eq(text), read: T(readE, readN),
    options: numOptions(ans, [1, 2, 3, 10], 0, 20), answer: ans,
    help: { html: helpH, text: T('Mira los bloques y cuéntalos.', 'Look at the blocks and count them.') },
    explain: T(`${full}.`, `${full}.`),
  };
}

function tensOnes(n) {
  return `<span class="tn"><em>${n}</em>${Array.from({ length: Math.floor(n / 10) }, () => '<span class="rod"></span>').join('')}${blk(n % 10, 'c2')}</span>`;
}

function comparar(g) {
  const max = g === 1 ? 10 : g === 2 ? 50 : 99;
  let a = ri(1, max), b = ri(1, max);
  if (g === 3) { b = Math.min(99, Math.max(1, a + pick([-9, -7, -5, -3, -1, 1, 3, 5, 7, 9]))); }
  while (a === b) b = ri(1, max);
  const big = g === 1 ? true : Math.random() < 0.5;
  const ans = big ? Math.max(a, b) : Math.min(a, b);
  return {
    type: 'choice',
    prompt: big ? T('Toca el número MAYOR.', 'Tap the BIGGER number.') : T('Toca el número MENOR.', 'Tap the SMALLER number.'),
    visual: '<div class="bigletter">⚖️</div>', read: T(`${a} y ${b}`, `${a} and ${b}`),
    options: shuffle([a, b]).map((v) => ({ value: v, html: String(v) })), answer: ans,
    help: { html: `<div class="blocks">${tensOnes(a)}${tensOnes(b)}</div>`, text: T('Más bloques es un número mayor.', 'More blocks means a bigger number.') },
    explain: big ? T(`${ans} es mayor que ${a === ans ? b : a}.`, `${ans} is bigger than ${a === ans ? b : a}.`) : T(`${ans} es menor que ${a === ans ? b : a}.`, `${ans} is smaller than ${a === ans ? b : a}.`),
  };
}

const SHAPES = {
  circle: { es: 'el círculo', en: 'the circle', n: 0 }, square: { es: 'el cuadrado', en: 'the square', n: 4 },
  triangle: { es: 'el triángulo', en: 'the triangle', n: 3 }, rectangle: { es: 'el rectángulo', en: 'the rectangle', n: 4 },
  star: { es: 'la estrella', en: 'the star', n: 10 }, pentagon: { es: 'el pentágono', en: 'the pentagon', n: 5 }, hexagon: { es: 'el hexágono', en: 'the hexagon', n: 6 },
};
function poly(n, r, rot = -90) { return Array.from({ length: n }, (_, i) => { const a = (rot + i * 360 / n) * Math.PI / 180; return `${(50 + r * Math.cos(a)).toFixed(1)},${(50 + r * Math.sin(a)).toFixed(1)}`; }).join(' '); }
function starPts() { return Array.from({ length: 10 }, (_, i) => { const a = (-90 + i * 36) * Math.PI / 180, r = i % 2 ? 18 : 44; return `${(50 + r * Math.cos(a)).toFixed(1)},${(50 + r * Math.sin(a)).toFixed(1)}`; }).join(' '); }
export function shapeSvg(id, color) {
  const inner = { circle: `<circle cx="50" cy="50" r="40" fill="${color}"/>`, square: `<rect x="15" y="15" width="70" height="70" fill="${color}"/>`,
    triangle: `<polygon points="50,10 92,86 8,86" fill="${color}"/>`, rectangle: `<rect x="6" y="26" width="88" height="48" fill="${color}"/>`,
    star: `<polygon points="${starPts()}" fill="${color}"/>`, pentagon: `<polygon points="${poly(5, 42)}" fill="${color}"/>`, hexagon: `<polygon points="${poly(6, 42, 0)}" fill="${color}"/>` }[id];
  return `<svg viewBox="0 0 100 100" class="shape">${inner}</svg>`;
}
function figuras(g) {
  const pool = g === 1 ? ['circle', 'square', 'triangle'] : g === 2 ? ['circle', 'square', 'triangle', 'rectangle', 'star'] : Object.keys(SHAPES);
  const nOpts = g === 1 ? 3 : 4;
  const opts = shuffle(pool).slice(0, nOpts), ans = pick(opts);
  const cols = shuffle(['#ff4fa3', '#2d9cff', '#ffb300', '#00c853', '#a855f7', '#ff5a36']);
  const S = SHAPES[ans];
  const sides = ans === 'circle' ? T('El círculo es redondo y no tiene lados.', 'The circle is round and has no sides.') :
    ans === 'star' ? T('La estrella tiene 5 puntas.', 'The star has 5 points.') : T(`${S.es.replace(/^(el|la) /, 'El ')} tiene ${S.n} lados.`, `The ${S.en.replace('the ', '')} has ${S.n} sides.`);
  return {
    type: 'choice', prompt: T(`Toca ${S.es}.`, `Tap ${S.en}.`), visual: '<div class="bigletter">🔷</div>', read: null,
    options: opts.map((k, i) => ({ value: k, html: shapeSvg(k, cols[i]) })), answer: ans,
    help: { html: `<div class="names">${opts.map((k) => `<span>${shapeSvg(k, '#ddd').replace('class="shape"', 'class="shape sm"')} ${SHAPES[k].es} / ${SHAPES[k].en.replace('the ', '')}</span>`).join('')}</div>`, text: sides },
    explain: sides,
  };
}

// ---------- NIVEL B ----------

function multdiv(g) {
  let a, b, kind;
  if (g === 1) { a = ri(2, 5); b = ri(2, 5); kind = Math.random() < 0.7 ? 'mul' : 'div'; }
  else if (g === 2) { a = ri(2, 10); b = ri(2, 10); kind = pick(['mul', 'mul', 'div']); }
  else { kind = pick(['mul2', 'div', 'fac']); a = kind === 'mul2' ? ri(11, 19) : ri(12, 25); b = ri(3, 9); }
  let text, ans, readE, readN, expl, helpH = '', helpT;
  if (kind === 'mul' || kind === 'mul2') {
    ans = a * b; text = `${a} × ${b} = ?`; readE = `${a} por ${b}`; readN = `${a} times ${b}`; expl = `${a} × ${b} = ${ans}.`;
    if (kind === 'mul') {
      helpH = `<div class="grid" style="grid-template-columns:repeat(${b},13px)">${'<i></i>'.repeat(a * b)}</div>`;
      helpT = T(`${a} filas de ${b}: cuéntalas.`, `${a} rows of ${b}: count them.`);
    } else {
      const t = Math.floor(a / 10) * 10, o = a - t;
      helpT = T(`Parte el número: ${t} × ${b} = ${t * b} y ${o} × ${b} = ${o * b}. Luego suma.`, `Split it: ${t} × ${b} = ${t * b} and ${o} × ${b} = ${o * b}. Then add.`);
      helpH = eq(`${t}×${b} + ${o}×${b}`);
    }
  } else if (kind === 'div') {
    const prod = a * b; ans = a; text = `${prod} ÷ ${b} = ?`; readE = `${prod} entre ${b}`; readN = `${prod} divided by ${b}`; expl = `${prod} ÷ ${b} = ${ans}, porque ${ans} × ${b} = ${prod}.`;
    helpT = T(`Piensa: ¿qué número por ${b} da ${prod}?`, `Think: what number times ${b} makes ${prod}?`);
    helpH = a <= 12 ? `<div class="grid" style="grid-template-columns:repeat(${b},13px)">${'<i></i>'.repeat(a * b)}</div>` : '';
  } else {
    const prod = a * b; ans = a; text = `? × ${b} = ${prod}`; readE = `cuánto por ${b} es ${prod}`; readN = `what times ${b} makes ${prod}`; expl = `${ans} × ${b} = ${prod}.`;
    helpT = T(`Es una división escondida: ${prod} ÷ ${b}.`, `It is a hidden division: ${prod} ÷ ${b}.`);
  }
  return {
    type: 'choice', prompt: T('Resuelve.', 'Solve it.'), visual: eq(text), read: T(readE, readN),
    options: numOptions(ans, [a, b, 1, 2, 10], 1), answer: ans,
    help: { html: helpH, text: helpT }, explain: T(expl, expl),
  };
}

function fraccion(g) {
  const kinds = g === 1 ? ['id'] : g === 2 ? ['eq', 'cmp'] : ['add', 'qty'];
  const kind = pick(kinds);
  if (kind === 'id') {
    const d = pick([2, 3, 4, 5, 6, 8]), n = ri(1, d - 1);
    const cand = [[n, d], [d - n, d], [n + 1, d], [n - 1, d], [n, d + 1], [n, Math.max(2, d - 1)]].filter(([x, y]) => x >= 1 && x <= y && !(x === n && y === d));
    const set = [[n, d]]; for (const c of shuffle(cand)) if (set.length < 4 && !set.some((s) => s[0] === c[0] && s[1] === c[1]) && c[0] / c[1] !== n / d) set.push(c);
    return {
      type: 'choice', prompt: T('¿Qué fracción está pintada?', 'Which fraction is shaded?'), visual: bar(n, d),
      read: null, options: shuffle(set).map(([x, y]) => ({ value: `${x}/${y}`, html: fr(x, y) })), answer: `${n}/${d}`,
      help: { html: bar(n, d), text: T(`Hay ${n} partes pintadas de ${d} partes iguales.`, `${n} parts are shaded out of ${d} equal parts.`) },
      explain: T(`${n} de ${d} partes: ${n}/${d}.`, `${n} out of ${d} parts: ${n}/${d}.`),
    };
  }
  if (kind === 'eq') {
    const d = pick([2, 3, 4, 5]), n = ri(1, d - 1), k = ri(2, 4), ans = n * k;
    return {
      type: 'choice', prompt: T('Fracciones equivalentes: ¿qué número falta?', 'Equivalent fractions: which number is missing?'),
      visual: `<div class="eq">${fr(n, d)} = ${fr('?', d * k)}</div>`, read: null,
      options: numOptions(ans, [1, 2, k, n], 1), answer: ans,
      help: { html: bar(n, d) + bar(ans, d * k), text: T(`Multiplica arriba y abajo por ${k}.`, `Multiply the top and the bottom by ${k}.`) },
      explain: T(`${n}×${k} = ${ans}, y ${d}×${k} = ${d * k}. Así ${n}/${d} = ${ans}/${d * k}.`, `${n}×${k} = ${ans}, and ${d}×${k} = ${d * k}. So ${n}/${d} = ${ans}/${d * k}.`),
    };
  }
  if (kind === 'cmp') {
    const F = [[1, 2], [2, 3], [3, 4], [3, 5], [2, 5], [5, 6], [1, 3], [3, 8], [5, 8], [1, 4], [4, 5], [1, 6]];
    let a, b; do { a = pick(F); b = pick(F); } while (a[0] / a[1] === b[0] / b[1] || a[1] === b[1]);
    const big = a[0] / a[1] > b[0] / b[1] ? a : b;
    return {
      type: 'choice', prompt: T('Toca la fracción MAYOR.', 'Tap the BIGGER fraction.'), visual: '<div class="bigletter">⚖️</div>', read: null,
      options: [a, b].map(([x, y]) => ({ value: `${x}/${y}`, html: fr(x, y) })), answer: `${big[0]}/${big[1]}`,
      help: { html: `<div class="two">${bar(a[0], a[1])}${bar(b[0], b[1])}</div>`, text: T('Compara cuánto está pintado en cada barra.', 'Compare how much is shaded in each bar.') },
      explain: T(`${big[0]}/${big[1]} es mayor: ocupa más espacio en la barra.`, `${big[0]}/${big[1]} is bigger: it fills more of the bar.`),
    };
  }
  if (kind === 'add') {
    let n1, n2, d, a2;
    if (Math.random() < 0.5) { d = ri(5, 10); n1 = ri(1, Math.floor((d - 1) / 2)); n2 = ri(1, d - 1 - n1); a2 = d; }
    else { d = 4; n1 = 1; n2 = pick([1]); a2 = 2; }   // 1/2 + 1/4
    let top, bot, txt;
    if (a2 === 2) { top = 3; bot = 4; txt = `${fr(1, 2)} + ${fr(1, 4)} = ?`; }
    else { top = n1 + n2; bot = d; txt = `${fr(n1, d)} + ${fr(n2, d)} = ?`; }
    const cand = [[top, bot], [top, bot * 2], [top + 1, bot], [Math.max(1, top - 1), bot], [top, bot + 1]];
    const set = []; for (const c of cand) if (!set.some((s) => s[0] === c[0] && s[1] === c[1]) && c[0] <= c[1] + 3) set.push(c);
    const opts = shuffle([set[0], ...shuffle(set.slice(1)).slice(0, 3)]);
    const helpH = a2 === 2 ? bar(2, 4) + bar(1, 4) + bar(3, 4) : bar(n1, d) + bar(n2, d) + bar(top, bot);
    return {
      type: 'choice', prompt: T('Suma las fracciones.', 'Add the fractions.'), visual: eq(txt), read: null,
      options: opts.map(([x, y]) => ({ value: `${x}/${y}`, html: fr(x, y) })), answer: `${top}/${bot}`,
      help: { html: helpH, text: a2 === 2 ? T('1/2 es lo mismo que 2/4. Luego suma.', '1/2 is the same as 2/4. Then add.') : T('Mismo tamaño de partes: solo suma los de arriba.', 'Same size parts: just add the tops.') },
      explain: a2 === 2 ? T('1/2 = 2/4, y 2/4 + 1/4 = 3/4.', '1/2 = 2/4, and 2/4 + 1/4 = 3/4.') : T(`${n1}/${d} + ${n2}/${d} = ${top}/${bot}.`, `${n1}/${d} + ${n2}/${d} = ${top}/${bot}.`),
    };
  }
  // qty: fracción de una cantidad
  const d = pick([2, 3, 4, 5]), n = ri(1, d - 1), each = ri(2, 6), total = d * each, ans = n * each;
  return {
    type: 'choice', prompt: T('¿Cuánto es la fracción de la cantidad?', 'How much is the fraction of the amount?'),
    visual: `<div class="eq">${fr(n, d)} ${'de'} ${total} = ?</div>`, read: T(`${n} de ${d} partes de ${total}`, `${n} out of ${d} parts of ${total}`),
    options: numOptions(ans, [each, 1, 2, n], 1), answer: ans,
    help: { html: `<div class="groups">${Array.from({ length: d }, (_, i) => `<span class="gp ${i < n ? 'on' : ''}">${'<i></i>'.repeat(each)}</span>`).join('')}</div>`, text: T(`Reparte ${total} en ${d} grupos iguales y toma ${n}.`, `Share ${total} into ${d} equal groups and take ${n}.`) },
    explain: T(`${total} ÷ ${d} = ${each}, y ${each} × ${n} = ${ans}.`, `${total} ÷ ${d} = ${each}, and ${each} × ${n} = ${ans}.`),
  };
}

function dinero(g) {
  const optsM = (ans) => numOptions(ans, [25, 50, 100, 10, 75], 1).map((o) => ({ value: o.value, html: fmt(o.value) }));
  if (g === 1) {
    const a = ri(1, 6) * 100 + pick([0, 25, 50, 75]), b = ri(1, 5) * 100 + pick([25, 50, 75]), ans = a + b;
    return {
      type: 'choice', prompt: T('¿Cuánto cuestan los dos?', 'How much do the two cost?'),
      visual: eq(`🍧 ${fmt(a)} + 🧃 ${fmt(b)}`), read: T(`${fmt(a).slice(1)} dólares más ${fmt(b).slice(1)} dólares`, `${fmt(a).slice(1)} dollars plus ${fmt(b).slice(1)} dollars`),
      options: optsM(ans), answer: ans,
      help: { html: eq(`${a / 100} + ${b / 100}`), text: T('Suma primero los dólares y luego los centavos.', 'Add the dollars first, then the cents.') },
      explain: T(`${fmt(a)} + ${fmt(b)} = ${fmt(ans)}.`, `${fmt(a)} + ${fmt(b)} = ${fmt(ans)}.`),
    };
  }
  if (g === 2) {
    const pay = pick([10, 20]) * 100, c = ri(1, pay === 1000 ? 9 : 17) * 100 + pick([0, 25, 50, 75]), ans = pay - c;
    return {
      type: 'choice', prompt: T('Pagas y te dan cambio. ¿Cuánto es el cambio?', 'You pay and get change. How much is your change?'),
      visual: eq(`💵 ${fmt(pay)} − 🍧 ${fmt(c)}`), read: T(`pagas ${pay / 100} dólares, cuesta ${fmt(c).slice(1)} dólares`, `you pay ${pay / 100} dollars, it costs ${fmt(c).slice(1)} dollars`),
      options: optsM(ans), answer: ans,
      help: { html: eq(`${fmt(c)} → ${fmt(pay)}`), text: T('Cuenta hacia arriba desde el precio hasta lo que pagaste.', 'Count up from the price to what you paid.') },
      explain: T(`${fmt(pay)} − ${fmt(c)} = ${fmt(ans)}.`, `${fmt(pay)} − ${fmt(c)} = ${fmt(ans)}.`),
    };
  }
  const price = pick([10, 20, 30, 40, 50, 60, 80]), pct = pick([10, 20, 25, 50]);
  const disc = price * 100 * pct / 100, ans = price * 100 - disc;
  const opts = shuffle([ans, disc, ans + 100, ans - 50].filter((v, i, a) => v > 0 && a.indexOf(v) === i)).map((v) => ({ value: v, html: fmt(v) }));
  while (opts.length < 4) { const v = ans + 100 * (opts.length + 1); if (!opts.some((o) => o.value === v)) opts.push({ value: v, html: fmt(v) }); }
  return {
    type: 'choice', prompt: T('Hay un descuento. ¿Cuánto pagas?', 'There is a discount. How much do you pay?'),
    visual: eq(`👕 ${fmt(price * 100)} · −${pct}%`), read: T(`${price} dólares con ${pct} por ciento de descuento`, `${price} dollars with ${pct} percent off`),
    options: shuffle(opts), answer: ans,
    help: { html: eq(`${pct}% de ${price} = ${fmt(disc)}`), text: T(`Primero calcula el descuento (${fmt(disc)}), luego réstalo del precio.`, `First find the discount (${fmt(disc)}), then take it away from the price.`) },
    explain: T(`Descuento: ${fmt(disc)}. ${fmt(price * 100)} − ${fmt(disc)} = ${fmt(ans)}.`, `Discount: ${fmt(disc)}. ${fmt(price * 100)} − ${fmt(disc)} = ${fmt(ans)}.`),
  };
}

function problemas(g) {
  const nE = pick(ES.wordProblem.names), nN = pick(EN.wordProblem.names), tE = pick(ES.wordProblem.things), tN = pick(EN.wordProblem.things);
  let es, en, ans, s1, s2;
  if (g === 1) {
    const a = ri(8, 15), b = ri(3, 9), c = ri(2, 8), t = a + b; ans = t - c;
    es = `${nE} tiene ${a} ${tE}. Le regalan ${b} más y después regala ${c}. ¿Cuántas le quedan?`;
    en = `${nN} has ${a} ${tN}. ${nN} gets ${b} more and then gives away ${c}. How many are left?`;
    s1 = T(`Paso 1: ${a} + ${b} = ${t}.`, `Step 1: ${a} + ${b} = ${t}.`); s2 = T(`Paso 2: ${t} − ${c} = ${ans}.`, `Step 2: ${t} − ${c} = ${ans}.`);
  } else if (g === 2) {
    const a = ri(3, 8), b = ri(4, 9), c = ri(2, 9), t = a * b; ans = t + c;
    es = `Hay ${a} bolsas con ${b} dulces cada una y ${c} dulces sueltos. ¿Cuántos dulces hay en total?`;
    en = `There are ${a} bags with ${b} candies in each one, and ${c} loose candies. How many candies are there in all?`;
    s1 = T(`Paso 1: ${a} × ${b} = ${t}.`, `Step 1: ${a} × ${b} = ${t}.`); s2 = T(`Paso 2: ${t} + ${c} = ${ans}.`, `Step 2: ${t} + ${c} = ${ans}.`);
  } else if (Math.random() < 0.5) {
    const k = ri(3, 8), m = ri(4, 9), e = ri(1, m - 1), n = k * m; ans = m - e;
    es = `Se reparten ${n} galletas entre ${k} niños por igual. Luego cada niño se come ${e}. ¿Cuántas galletas le quedan a cada niño?`;
    en = `${n} cookies are shared equally among ${k} children. Then each child eats ${e}. How many cookies does each child have left?`;
    s1 = T(`Paso 1: ${n} ÷ ${k} = ${m}.`, `Step 1: ${n} ÷ ${k} = ${m}.`); s2 = T(`Paso 2: ${m} − ${e} = ${ans}.`, `Step 2: ${m} − ${e} = ${ans}.`);
  } else {
    const x = ri(3, 9), k = ri(3, 6), tot = x * k, y = Math.ceil((tot + 1) / 10) * 10; ans = y - tot;
    es = `Cada entrada cuesta $${x}. Compras ${k} entradas y pagas con $${y}. ¿Cuánto te devuelven?`;
    en = `Each ticket costs $${x}. You buy ${k} tickets and pay with $${y}. How much change do you get?`;
    s1 = T(`Paso 1: ${k} × ${x} = ${tot}.`, `Step 1: ${k} × ${x} = ${tot}.`); s2 = T(`Paso 2: ${y} − ${tot} = ${ans}.`, `Step 2: ${y} − ${tot} = ${ans}.`);
  }
  return {
    type: 'choice', prompt: T(es, en), visual: '<div class="bigletter">🧩</div>', read: null,
    options: numOptions(ans, [1, 2, 3, 5, 10], 0), answer: ans,
    help: { text: T('Resuélvelo en dos pasos: piensa el primero y después el segundo.', 'Solve it in two steps: think about the first one, then the second.') },
    explain: T(`${s1.es} ${s2.es}`, `${s1.en} ${s2.en}`),
  };
}

function itemsFor(list, g) {
  const exact = list.filter((i) => i.tier === g), upto = list.filter((i) => i.tier <= g);
  return exact.length && Math.random() < 0.7 ? exact : upto;
}

function vocabulario(g, ctx) {
  const L = ctx.lang, doSpell = g >= 2 ? Math.random() < 0.5 : false;
  if (doSpell || g === 99) {
    const s = pick(itemsFor(C[L].spelling, g)), opts = shuffle([s.ok, ...s.wrong]);
    return {
      type: 'choice', prompt: T('¿Cuál está bien escrita?', 'Which one is spelled correctly?'), visual: '<div class="bigletter">✏️</div>', read: null,
      options: opts.map((x) => ({ value: x, html: x })), answer: s.ok,
      help: { text: T('Fíjate letra por letra, con calma.', 'Look at it letter by letter, slowly.') },
      explain: T(`Se escribe «${s.ok}».`, `It is spelled "${s.ok}".`),
    };
  }
  const v = pick(itemsFor(C[L].vocab, g)), opts = shuffle([v.ok, ...v.wrong]);
  return {
    type: 'choice', prompt: T('¿Qué significa esta palabra?', 'What does this word mean?'),
    visual: `<div class="wordcard"><span class="word">${v.w}</span></div>`, read: v.w,
    options: opts.map((x) => ({ value: x, html: x })), answer: v.ok,
    help: { text: T('Piensa en una frase donde uses esa palabra.', 'Think of a sentence that uses that word.') },
    explain: T(`«${v.w}» significa: ${v.ok}.`, `"${v.w}" means: ${v.ok}.`),
  };
}

function adivinanzas(g, ctx) {
  const L = ctx.lang, r = pick(itemsFor(C[L].riddles, g)), opts = shuffle([r.a, ...r.wrong]);
  return {
    type: 'choice', prompt: T('Lee la adivinanza y elige la respuesta.', 'Read the riddle and choose the answer.'),
    visual: `<div class="sentence">${r.q}</div>`, read: r.q,
    options: opts.map((x) => ({ value: x, html: x })), answer: r.a,
    help: { text: T('Busca las pistas: ¿qué dice de cómo es y qué hace?', 'Look for clues: what does it say about how it looks and what it does?') },
    explain: T(`La respuesta es: ${r.a}.`, `The answer is: ${r.a}.`),
  };
}

export const GENERATORS = { contar, letras, palabras, lectura, sumresta, comparar, figuras, multdiv, fraccion, dinero, problemas, vocabulario, adivinanzas };

// Ayudas para crear retos a mano (tienda, misiones).
export { numOptions, T, shuffle, ri, pick, eq, C as CONTENT };
