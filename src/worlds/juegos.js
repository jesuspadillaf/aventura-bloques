// Preguntas y juegos de tocar con el dedo para los mundos propios. Nadie pierde: se puede probar las veces que haga falta.
// Cada juego devuelve una promesa: true si se terminó, false si se cerró antes (se puede volver a abrir).
import { sfx } from '../audio.js';
import { speak, stopSpeech } from '../speech.js';
import { openSheet } from '../modal.js';
import { confetti } from '../learning/challenges.js';

const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/** Pregunta con 3 opciones. item = [es, en, [correcta es, en], [mala], [mala], explicación es, en]. */
export function askOne(p, item) {
  const L = (p.lang || 'es') === 'bi' ? ['es', 'en'] : [p.lang || 'es'];
  const q = { es: item[0], en: item[1] }, o = item.slice(2, 5).map((a) => ({ es: a[0], en: a[1] })), f = { es: item[5], en: item[6] };
  const order = shuffle([0, 1, 2]);
  return new Promise((res) => {
    const s = openSheet('🧠 ¡Un reto!', '', { closable: false, onClose: stopSpeech });
    s.el.style.zIndex = 90;
    const sayIt = () => { stopSpeech(); L.forEach((l) => speak(q[l], l)); };
    s.body.innerHTML = `<div style="text-align:center"><p style="font-size:${p.level === 'B' ? 23 : 27}px;margin:4px 0 12px;line-height:1.3">${L.map((l) => esc(q[l])).join('<br>')}</p>
      <div class="sgrid">${order.map((i, pos) => `<button class="mbtn ${['g', 'b', 'y'][pos]}" data-o="${i}" style="min-height:74px;flex-direction:column;font-size:21px">${L.map((l, n) => (n ? `<small>${esc(o[i][l])}</small>` : esc(o[i][l]))).join('')}</button>`).join('')}</div>
      <div id="fb" style="font-size:21px;margin:12px 0 4px;min-height:30px"></div>
      <div class="row"><button class="mbtn b" id="spk">🔊 Escuchar</button></div></div>`;
    s.body.querySelector('#spk').onclick = () => { sfx.pop(); sayIt(); };
    if (p.level !== 'B') setTimeout(sayIt, 350);
    s.body.querySelectorAll('[data-o]').forEach((b) => {
      b.onclick = () => {
        if (b.dataset.o !== '0') { sfx.pop(); b.disabled = true; s.body.querySelector('#fb').textContent = '🤔 ¡Casi! Inténtalo otra vez, tú puedes.'; return; }
        sfx.ding(); confetti();
        s.body.querySelectorAll('[data-o]').forEach((x) => { x.disabled = true; });
        s.body.querySelector('#fb').innerHTML = `✅ <b>${esc(f[L[0]])}</b>`;
        stopSpeech(); L.forEach((l) => speak(f[l], l));
        const row = s.body.querySelector('.row'); row.innerHTML = '<button class="mbtn g" id="nx">➡ Seguir</button>';
        row.querySelector('#nx').onclick = () => { s.close(); res(); };
      };
    });
  });
}

/** Ventana base de un juego: título, instrucción (leída en voz alta a las pequeñas) y 🔊. */
function game(p, title, help, inner, run) {
  return new Promise((res) => {
    let over = false, stop = () => {};
    const end = (ok) => { if (over) return; over = true; stop(); stopSpeech(); res(ok); };
    const s = openSheet(title, `<div style="text-align:center">
      <p style="font-size:22px;margin:0 0 8px">${esc(help)} <button class="mbtn b" id="spk" style="display:inline-flex;min-height:46px;font-size:20px">🔊</button></p>${inner}
      <p id="msg2" style="font-size:24px;font-weight:800;min-height:32px;margin:6px 0 0"></p></div>`, { onClose: () => end(false) });
    s.el.style.zIndex = 90;
    s.body.querySelector('#spk').onclick = () => { stopSpeech(); speak(help, 'es'); };
    if (p.level !== 'B') setTimeout(() => speak(help, 'es'), 300);
    const win = (text) => {
      if (over) return; sfx.fanfare(); confetti();
      s.body.querySelector('#msg2').textContent = text;
      setTimeout(() => { end(true); s.close(); }, 1500);
    };
    stop = run(s.body, win) || stop;
  });
}

const CANVAS = (w, h) => `<canvas id="cv" width="${w}" height="${h}" style="width:min(100%,${w}px,${Math.round(52 * w / h)}vh);aspect-ratio:${w}/${h};touch-action:none;border-radius:18px;border:4px solid #fff;box-shadow:0 0 0 3px #c9a45a"></canvas>`;
function drag(cv, fn) {
  let down = false;
  const at = (e) => { const r = cv.getBoundingClientRect(); fn((e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height); };
  cv.addEventListener('pointerdown', (e) => { down = true; cv.setPointerCapture(e.pointerId); at(e); e.preventDefault(); });
  cv.addEventListener('pointermove', (e) => { if (down) at(e); });
  cv.addEventListener('pointerup', () => { down = false; });
  cv.addEventListener('pointercancel', () => { down = false; });
}

/** Cepillar la arena hasta descubrir el tesoro escondido. */
export function brushGame(p, icon, name, o = {}) {
  const [c1, c2] = o.colors || ['#e9c97e', '#f0d28a'], back = o.back || '#8a6a3a';
  return game(p, o.title || '🖌️ Excavación', o.help || 'Cepilla la arena con tu dedo, con mucho cuidado.', CANVAS(480, 300), (body, win) => {
    const cv = body.querySelector('#cv'), g = cv.getContext('2d');
    const cols = 8, rows = 5, hits = new Array(cols * rows).fill(0), need = p.level === 'B' ? 5 : 3;
    const under = document.createElement('canvas'); under.width = 480; under.height = 300;
    const u = under.getContext('2d'); u.fillStyle = back; u.fillRect(0, 0, 480, 300); u.font = '170px serif'; u.textAlign = 'center'; u.textBaseline = 'middle'; u.fillText(icon, 240, 160);
    const draw = () => {
      g.drawImage(under, 0, 0);
      for (let i = 0; i < cols * rows; i++) {
        const a = Math.max(0, 1 - hits[i] / need); if (!a) continue;
        const x = (i % cols) * 60, y = Math.floor(i / cols) * 60;
        g.globalAlpha = a; g.fillStyle = (i + Math.floor(i / cols)) % 2 ? c1 : c2; g.fillRect(x, y, 60, 60); g.globalAlpha = 1;
      }
    };
    let lastCell = -1;
    drag(cv, (x, y) => {
      const i = Math.min(rows - 1, Math.max(0, y / 60 | 0)) * cols + Math.min(cols - 1, Math.max(0, x / 60 | 0));
      if (i === lastCell) return; lastCell = i; hits[i]++; if (hits[i] <= need) sfx.step(); draw();
      if (hits.filter((h) => h >= need).length >= cols * rows * 0.8) { hits.fill(need); draw(); win(o.win || `¡Encontraste ${name}!`); }
    });
    draw();
  });
}

/** Rompecabezas: toca dos piezas para cambiarlas de lugar. */
export function jigsawGame(p, o = {}) {
  const n = p.level === 'B' ? 3 : 2, size = 360, t = size / n;
  return game(p, o.title || '🏺 El jarrón roto', o.help || 'Toca dos piezas para cambiarlas de lugar y arma el jarrón.', CANVAS(size, size), (body, win) => {
    const cv = body.querySelector('#cv'), g = cv.getContext('2d');
    const img = document.createElement('canvas'); img.width = img.height = size;
    const c = img.getContext('2d'); if (o.paint) o.paint(c, size); else {
    c.fillStyle = '#10234f'; c.fillRect(0, 0, size, size);
    c.fillStyle = '#d9772e'; c.beginPath(); c.moveTo(130, 40); c.lineTo(230, 40); c.lineTo(205, 90); c.bezierCurveTo(330, 150, 290, 320, 230, 335); c.lineTo(130, 335); c.bezierCurveTo(70, 320, 30, 150, 155, 90); c.fill();
    c.fillStyle = '#1f9d8a'; c.fillRect(92, 180, 176, 30); c.fillStyle = '#ffc928'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(106 + i * 30, 195, 9, 0, 7); c.fill(); }
    c.font = '54px serif'; c.textAlign = 'center'; c.fillText('🐫', 130, 270); c.fillText('🌴', 232, 285); c.fillText('☀️', 300, 70); c.fillText('🐈', 55, 80);
    }
    const order = [...Array(n * n).keys()]; do shuffle(order); while (order.every((v, i) => v === i));
    let sel = -1, done = false;
    const draw = () => {
      g.clearRect(0, 0, size, size);
      order.forEach((v, i) => {
        const x = (i % n) * t, y = Math.floor(i / n) * t;
        g.drawImage(img, (v % n) * t, Math.floor(v / n) * t, t, t, x, y, t, t);
        if (!done) { g.strokeStyle = i === sel ? '#ff2e8a' : '#fff'; g.lineWidth = i === sel ? 10 : 3; g.strokeRect(x + 2, y + 2, t - 4, t - 4); }
      });
    };
    cv.addEventListener('pointerdown', (e) => {
      if (done) return;
      const r = cv.getBoundingClientRect(), i = Math.min(n - 1, (e.clientY - r.top) / r.height * n | 0) * n + Math.min(n - 1, (e.clientX - r.left) / r.width * n | 0);
      sfx.pop();
      if (sel < 0) sel = i; else { [order[sel], order[i]] = [order[i], order[sel]]; sel = -1; }
      if (order.every((v, k) => v === k)) { done = true; win(o.win || '¡Quedó como nuevo!'); }
      draw();
    });
    draw();
  });
}

/** Espejos: toca para girarlos y lleva la luz del sol hasta el cofre. */
export function mirrorGame(p) {
  // Rejilla 5x4. La luz entra por la izquierda en la fila 0. «/» y «\» desvían 90 grados.
  const levels = p.level === 'B'
    ? { mirrors: { '1,0': '/', '1,3': '/', '3,3': '\\', '3,1': '\\', '4,1': '/', '2,2': '/' }, goal: [4, 0] }
    : { mirrors: { '2,0': '/', '2,3': '/' }, goal: [4, 3] };
  return game(p, '💡 El camino de la luz', 'Toca los espejos para girarlos y lleva la luz hasta el cofre.', CANVAS(500, 400), (body, win) => {
    const cv = body.querySelector('#cv'), g = cv.getContext('2d'), m = Object.assign({}, levels.mirrors);
    let done = false;
    const trace = () => {
      let x = 0, y = 0, dx = 1, dy = 0; const path = [[-0.5, 0]];
      for (let step = 0; step < 40; step++) {
        if (x < 0 || y < 0 || x > 4 || y > 3) { path.push([x, y]); return { path, ok: false }; }
        path.push([x, y]);
        if (x === levels.goal[0] && y === levels.goal[1]) return { path, ok: true };
        const t = m[x + ',' + y];
        if (t === '/') [dx, dy] = [-dy, -dx]; else if (t === '\\') [dx, dy] = [dy, dx];
        x += dx; y += dy;
      }
      return { path, ok: false };
    };
    const draw = () => {
      const r = trace(), px = (v) => v * 100 + 50;
      g.fillStyle = '#3d2b1f'; g.fillRect(0, 0, 500, 400);
      for (let x = 0; x < 5; x++) for (let y = 0; y < 4; y++) { g.fillStyle = (x + y) % 2 ? '#5a4330' : '#66503a'; g.fillRect(x * 100 + 2, y * 100 + 2, 96, 96); }
      g.strokeStyle = '#ffe14a'; g.lineWidth = 12; g.lineJoin = 'round'; g.beginPath(); r.path.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](px(x), px(y))); g.stroke();
      for (const k of Object.keys(m)) {
        const [x, y] = k.split(',').map(Number); g.strokeStyle = '#8fe4ff'; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath();
        if (m[k] === '/') { g.moveTo(px(x) - 28, px(y) + 28); g.lineTo(px(x) + 28, px(y) - 28); } else { g.moveTo(px(x) - 28, px(y) - 28); g.lineTo(px(x) + 28, px(y) + 28); }
        g.stroke();
      }
      g.font = '56px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(r.ok ? '💎' : '🎁', px(levels.goal[0]), px(levels.goal[1]));
      g.fillText('☀️', 24, 50);
      return r.ok;
    };
    // empieza desordenado
    for (const k of Object.keys(m)) if (Math.random() < 0.5) m[k] = m[k] === '/' ? '\\' : '/';
    if (trace().ok) { const k = Object.keys(m)[0]; m[k] = m[k] === '/' ? '\\' : '/'; }
    cv.addEventListener('pointerdown', (e) => {
      if (done) return;
      const b = cv.getBoundingClientRect(), k = ((e.clientX - b.left) / b.width * 5 | 0) + ',' + ((e.clientY - b.top) / b.height * 4 | 0);
      if (!m[k]) return; m[k] = m[k] === '/' ? '\\' : '/'; sfx.pop();
      if (draw()) { done = true; win('¡La luz llegó al tesoro!'); }
    });
    draw();
  });
}

/** Parejas: encuentra cada jeroglífico con su dibujo. */
export function pairsGame(p, o = {}) {
  const all = o.pairs || [['𓆣', '🪲'], ['𓅓', '🦉'], ['𓃭', '🦁'], ['𓆓', '🐍'], ['𓇳', '☀️'], ['𓆟', '🐟']];
  const set = all.slice(0, p.level === 'B' ? 6 : 3);
  const cards = shuffle(set.flatMap(([a, b], i) => [{ i, f: a }, { i, f: b }]));
  return game(p, o.title || '📜 El escriba', o.help || 'Voltea dos cartas y junta cada signo egipcio con su dibujo.', `<div style="display:grid;grid-template-columns:repeat(${p.level === 'B' ? 4 : 3},1fr);gap:10px;max-width:520px;margin:auto">${cards.map((c, k) => `<button class="mbtn y" data-c="${k}" style="min-height:86px;font-size:46px;color:#3d2b1f">❓</button>`).join('')}</div>`, (body, win) => {
    let first = null, wait = false, found = 0;
    const btn = [...body.querySelectorAll('[data-c]')];
    btn.forEach((b) => {
      b.onclick = () => {
        const c = cards[+b.dataset.c];
        if (wait || b.textContent !== '❓') return;
        b.textContent = c.f; b.classList.remove('y'); sfx.pop();
        if (!first) { first = { b, c }; return; }
        if (first.c.i === c.i) { sfx.ding(); b.classList.add('g'); first.b.classList.add('g'); first = null; if (++found === set.length) win(o.win || '¡Ya lees como un escriba!'); return; }
        wait = true; const f = first; first = null;
        setTimeout(() => { [f.b, b].forEach((x) => { x.textContent = '❓'; x.classList.add('y'); }); wait = false; }, 1100);
      };
    });
  });
}

/** Caligrafía: repasa cada trazo pasando el dedo por los puntos en orden. */
export function traceGame(p) {
  const H = (y, a = 60, b = 300) => [[a, y], [(a + b) / 2, y], [b, y]];
  const chars = p.level === 'B'
    ? [['大', 'grande', [H(130), [[180, 45], [180, 130], [140, 240], [70, 315]], [[180, 140], [225, 240], [295, 315]]]],
      ['山', 'montaña', [[[180, 60], [180, 180], [180, 290]], [[75, 160], [75, 290], [180, 290], [285, 290]], [[285, 160], [285, 225], [285, 290]]]]]
    : [['一', 'uno', [H(180)]], ['二', 'dos', [H(120, 90, 270), H(250)]], ['人', 'persona', [[[185, 60], [170, 180], [70, 310]], [[180, 150], [225, 240], [295, 310]]]]];
  return game(p, '🖌️ El pincel', 'Pasa tu dedo por los puntos, del número uno en adelante.', CANVAS(360, 360), (body, win) => {
    const cv = body.querySelector('#cv'), g = cv.getContext('2d');
    let ci = 0, si = 0, pi = 0, pause = false, timer = 0;
    const draw = () => {
      const [ch, mean, strokes] = chars[ci];
      g.fillStyle = '#fff8ea'; g.fillRect(0, 0, 360, 360);
      g.fillStyle = 'rgba(0,0,0,.08)'; g.font = '300px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, 180, 190);
      g.lineCap = 'round'; g.lineJoin = 'round';
      strokes.forEach((st, k) => {
        const upto = k < si ? st.length : k === si ? pi : 0; if (!upto) return;
        g.strokeStyle = '#1c1c22'; g.lineWidth = 26; g.beginPath(); st.slice(0, upto).forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.lineTo(st[upto - 1][0] + 0.1, st[upto - 1][1]); g.stroke();
      });
      const st = strokes[si];
      if (st) st.forEach(([x, y], i) => { if (i < pi) return; g.fillStyle = i === pi ? '#de2910' : '#f4a09a'; g.beginPath(); g.arc(x, y, i === pi ? 20 : 12, 0, 7); g.fill(); if (i === pi) { g.fillStyle = '#fff'; g.font = '800 22px system-ui'; g.fillText(String(si + 1), x, y + 1); } });
      g.fillStyle = '#de2910'; g.font = '800 26px system-ui'; g.fillText(`${ch} = ${mean}`, 180, 24);
    };
    drag(cv, (x, y) => {
      if (pause) return;
      const strokes = chars[ci][2], st = strokes[si]; if (!st) return;
      if (Math.hypot(x - st[pi][0], y - st[pi][1]) > 34) return;
      pi++; sfx.step();
      if (pi >= st.length) { si++; pi = 0; sfx.ding(); }
      draw();
      if (si >= strokes.length) {
        if (ci + 1 >= chars.length) { pause = true; win('¡Escribiste en chino!'); return; }
        pause = true; timer = setTimeout(() => { ci++; si = 0; pi = 0; pause = false; draw(); }, 1100);
      }
    });
    draw();
    return () => clearTimeout(timer);
  });
}

/** Cometa: muévela con el dedo y recoge las estrellas. */
export function kiteGame(p) {
  const need = p.level === 'B' ? 8 : 5;
  return game(p, '🪁 La cometa', 'Mueve la cometa con tu dedo y atrapa las estrellas.', CANVAS(480, 320), (body, win) => {
    const cv = body.querySelector('#cv'), g = cv.getContext('2d');
    const kite = { x: 120, y: 200, tx: 120, ty: 200 }; let got = 0, raf = 0, t = 0, over = false;
    const star = { x: 360, y: 90 };
    const move = () => { star.x = 50 + Math.random() * 380; star.y = 40 + Math.random() * 220; };
    drag(cv, (x, y) => { kite.tx = x; kite.ty = y; });
    const loop = () => {
      t += 0.03; kite.x += (kite.tx - kite.x) * 0.08; kite.y += (kite.ty - kite.y) * 0.08;
      const sx = star.x + Math.sin(t * 1.4) * (p.level === 'B' ? 30 : 10), sy = star.y + Math.cos(t) * 12;
      g.fillStyle = '#9fd8ff'; g.fillRect(0, 0, 480, 320); g.fillStyle = '#4d7d50'; g.beginPath(); g.moveTo(0, 320); g.lineTo(110, 250); g.lineTo(230, 300); g.lineTo(350, 235); g.lineTo(480, 320); g.fill();
      g.strokeStyle = '#6b4a2a'; g.lineWidth = 2; g.beginPath(); g.moveTo(20, 320); g.quadraticCurveTo(kite.x * 0.4, 310, kite.x, kite.y + 34); g.stroke();
      g.fillStyle = '#de2910'; g.beginPath(); g.moveTo(kite.x, kite.y - 36); g.lineTo(kite.x + 28, kite.y); g.lineTo(kite.x, kite.y + 36); g.lineTo(kite.x - 28, kite.y); g.fill();
      g.fillStyle = '#ffc928'; for (let i = 1; i < 5; i++) g.fillRect(kite.x - 5 + Math.sin(t * 5 - i) * 9, kite.y + 34 + i * 14, 10, 8);
      g.font = '40px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('⭐', sx, sy);
      g.fillStyle = '#162447'; g.font = '800 24px system-ui'; g.fillText(`⭐ ${got} de ${need}`, 420, 22);
      if (!over && Math.hypot(kite.x - sx, kite.y - sy) < 40) { got++; sfx.ding(); move(); if (got >= need) { over = true; win('¡Qué bien vuela tu cometa!'); } }
      raf = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(raf);
  });
}

/** Ritmo: mira y repite la secuencia de luces. Si te equivocas, se vuelve a mostrar. */
export function rhythmGame(p, o) {
  const top = p.level === 'B' ? 5 : 3;
  const pads = o.pads.map((ic, i) => `<button class="mbtn ${['g', 'b', 'y', ''][i]}" data-pad="${i}" style="min-height:104px;font-size:56px;transition:transform .1s">${ic}</button>`).join('');
  return game(p, o.title, o.help, `<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:12px;max-width:440px;margin:auto">${pads}</div>`, (body, win) => {
    const btn = [...body.querySelectorAll('[data-pad]')], msg = body.querySelector('#msg2');
    const seq = [Math.random() * o.pads.length | 0, Math.random() * o.pads.length | 0]; let at = 0, busy = true; const timers = [];
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));
    const flash = (i) => { btn[i].style.transform = 'scale(1.18)'; btn[i].style.filter = 'brightness(1.6)'; sfx.pop(); later(() => { btn[i].style.transform = ''; btn[i].style.filter = ''; }, 380); };
    const show = () => { busy = true; msg.textContent = '👀 Mira…'; seq.forEach((v, k) => later(() => flash(v), 700 + k * 700)); later(() => { busy = false; at = 0; msg.textContent = '👉 ¡Te toca!'; }, 700 + seq.length * 700); };
    btn.forEach((b, i) => { b.onclick = () => {
      if (busy) return; flash(i);
      if (i !== seq[at]) { busy = true; msg.textContent = '🤔 ¡Casi! Mira otra vez.'; later(show, 900); return; }
      if (++at < seq.length) return;
      busy = true;
      if (seq.length >= top) { win(o.win); return; }
      sfx.ding(); msg.textContent = '🎉 ¡Muy bien!'; seq.push(Math.random() * o.pads.length | 0); later(show, 900);
    }; });
    show();
    return () => timers.forEach(clearTimeout);
  });
}

/** Receta: toca los ingredientes en el orden del pedido. */
export function recipeGame(p, o) {
  const len = p.level === 'B' ? 5 : 3, rounds = 3;
  return game(p, o.title, o.help, `<div id="order" style="font-size:46px;letter-spacing:8px;min-height:64px;background:#fff6dd;border-radius:16px;margin-bottom:10px"></div>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;max-width:520px;margin:auto">${o.items.map((ic, i) => `<button class="mbtn ${['g', 'b', 'y'][i % 3]}" data-in="${i}" style="min-height:78px;font-size:42px">${ic}</button>`).join('')}</div>`, (body, win) => {
    let round = 0, at = 0, want = [], wait = false, timer = 0;
    const box = body.querySelector('#order'), msg = body.querySelector('#msg2');
    const draw = () => { box.innerHTML = want.map((v, i) => `<span data-want="${v}" style="opacity:${i < at ? 0.25 : 1}">${o.items[v]}</span>`).join(''); };
    const next = () => { want = shuffle([...o.items.keys()]).slice(0, len); at = 0; wait = false; msg.textContent = `${o.pedido} ${round + 1} de ${rounds}`; draw(); };
    body.querySelectorAll('[data-in]').forEach((b) => { b.onclick = () => {
      if (wait) return;
      if (+b.dataset.in !== want[at]) { sfx.pop(); msg.textContent = '🤔 Ese todavía no. Mira el pedido.'; return; }
      at++; sfx.ding(); draw();
      if (at < want.length) return;
      wait = true;
      if (++round >= rounds) { win(o.win); return; }
      msg.textContent = '😋 ¡Delicioso!'; timer = setTimeout(next, 900);
    }; });
    next();
    return () => clearTimeout(timer);
  });
}

/** Colorear en espejo: copia al otro lado el dibujo de la izquierda. */
export function paintGame(p, o) {
  const cols = p.level === 'B' ? 6 : 4, rows = p.level === 'B' ? 5 : 3, half = cols / 2, colors = o.colors.slice(0, p.level === 'B' ? 3 : 2);
  const model = [...Array(rows * half)].map(() => Math.random() * colors.length | 0), mine = model.map(() => -1);
  return game(p, o.title, o.help, `<div style="display:flex;gap:10px;justify-content:center;margin-bottom:8px">${colors.map((c, i) => `<button class="mbtn" data-col="${i}" style="width:74px;min-height:54px;background:${c}"></button>`).join('')}</div>${CANVAS(cols * 70, rows * 70)}`, (body, win) => {
    const cv = body.querySelector('#cv'), g = cv.getContext('2d'); let color = 0, done = false;
    const pick = (i) => { color = i; body.querySelectorAll('[data-col]').forEach((b, k) => { b.style.outline = k === i ? '6px solid #162447' : 'none'; }); };
    body.querySelectorAll('[data-col]').forEach((b) => { b.onclick = () => { sfx.pop(); pick(+b.dataset.col); }; });
    const draw = () => {
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const left = x < half, i = y * half + (left ? x : cols - 1 - x), v = left ? model[i] : mine[i];
        g.fillStyle = v < 0 ? '#fff' : colors[v]; g.fillRect(x * 70, y * 70, 70, 70);
        g.strokeStyle = '#333'; g.lineWidth = 2; g.strokeRect(x * 70, y * 70, 70, 70);
      }
      g.fillStyle = '#162447'; g.fillRect(half * 70 - 4, 0, 8, rows * 70);
    };
    cv.addEventListener('pointerdown', (e) => {
      if (done) return;
      const r = cv.getBoundingClientRect(), x = Math.min(cols - 1, (e.clientX - r.left) / r.width * cols | 0), y = Math.min(rows - 1, (e.clientY - r.top) / r.height * rows | 0);
      if (x < half) return;
      mine[y * half + cols - 1 - x] = color; sfx.step(); draw();
      if (mine.every((v, i) => v === model[i])) { done = true; win(o.win); }
    });
    pick(0); draw();
  });
}

/** Busca y encuentra: toca las cosas escondidas en el dibujo. */
export function findGame(p, o) {
  const need = p.level === 'B' ? 6 : 4, W = 560, H = 360;
  return game(p, o.title, o.help, CANVAS(W, H), (body, win) => {
    const cv = body.querySelector('#cv'), g = cv.getContext('2d');
    const cells = shuffle([...Array(8 * 5).keys()]).slice(0, need + (p.level === 'B' ? 26 : 14));
    const things = cells.map((c, i) => ({ x: (c % 8) * 70 + 35 + (Math.random() - 0.5) * 16, y: Math.floor(c / 8) * 62 + 66 + (Math.random() - 0.5) * 12, ic: i < need ? o.target : o.others[i % o.others.length], hit: false, good: i < need }));
    const draw = () => {
      const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, o.bg[0]); gr.addColorStop(1, o.bg[1]); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '40px serif';
      things.forEach((t) => { if (t.hit) { g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(t.x, t.y, 28, 0, 7); g.fill(); } g.fillStyle = '#000'; g.fillText(t.ic, t.x, t.y); });
      g.fillStyle = '#162447'; g.fillRect(0, 0, W, 34); g.fillStyle = '#fff'; g.font = '800 22px system-ui';
      g.fillText(`Busca ${o.target}   ${things.filter((t) => t.hit).length} de ${need}`, W / 2, 18);
    };
    let done = false;
    cv.addEventListener('pointerdown', (e) => {
      if (done) return;
      const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
      const t = things.find((q) => !q.hit && q.good && Math.hypot(q.x - x, q.y - y) < 36); if (!t) return;
      t.hit = true; sfx.ding(); draw();
      if (things.filter((q) => q.hit).length >= need) { done = true; win(o.win); }
    });
    draw();
  });
}

/** Lanzar: toca hacia donde quieres tirar. El blanco se mueve. */
export function throwGame(p, o) {
  const need = p.level === 'B' ? 5 : 3, W = 500, H = 340, size = p.level === 'B' ? 48 : 68;
  return game(p, o.title, o.help, CANVAS(W, H), (body, win) => {
    const cv = body.querySelector('#cv'), g = cv.getContext('2d');
    let got = 0, raf = 0, t = 0, shot = null, over = false;
    const aim = () => ({ x: W / 2 + Math.sin(t * (p.level === 'B' ? 1.3 : 0.7)) * 170, y: 90 });
    cv.addEventListener('pointerdown', (e) => {
      if (shot || over) return;
      const r = cv.getBoundingClientRect(); shot = { u: 0, tx: (e.clientX - r.left) / r.width * W }; sfx.pop();
    });
    const loop = () => {
      t += 0.025;
      g.fillStyle = o.bg[0]; g.fillRect(0, 0, W, H); g.fillStyle = o.bg[1]; g.fillRect(0, 150, W, H - 150);
      const a = aim(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${size}px serif`; g.fillStyle = '#000'; g.fillText(o.target, a.x, a.y);
      let bx = W / 2, by = 300;
      if (shot) {
        shot.u += 0.035; bx = W / 2 + (shot.tx - W / 2) * shot.u; by = 300 - 210 * shot.u;
        if (shot.u >= 1) { if (Math.abs(shot.tx - aim().x) < size * 0.9) { got++; sfx.ding(); if (got >= need) { over = true; win(o.win); } } shot = null; }
      }
      g.font = '46px serif'; g.fillText(o.ball, bx, by);
      g.fillStyle = '#162447'; g.font = '800 24px system-ui'; g.fillText(`${got} de ${need}`, 440, 24);
      raf = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(raf);
  });
}

/** Atrapar: mueve la canasta con el dedo y recoge lo que cae. */
export function catchGame(p, o) {
  const need = p.level === 'B' ? 12 : 6, W = 480, H = 340;
  return game(p, o.title, o.help, CANVAS(W, H), (body, win) => {
    const cv = body.querySelector('#cv'), g = cv.getContext('2d');
    let got = 0, raf = 0, x = W / 2, tx = W / 2, over = false, n = 0;
    const drop = () => ({ x: 50 + Math.random() * (W - 100), y: -30, ic: o.falls[n++ % o.falls.length] });
    let item = drop();
    drag(cv, (px) => { tx = px; });
    const loop = () => {
      x += (tx - x) * 0.18; item.y += p.level === 'B' ? 3.4 : 2.2;
      g.fillStyle = o.bg[0]; g.fillRect(0, 0, W, H); g.fillStyle = o.bg[1]; g.fillRect(0, H - 40, W, 40);
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#000'; g.font = '44px serif'; g.fillText(item.ic, item.x, item.y);
      g.font = '70px serif'; g.fillText(o.basket, x, H - 44);
      if (!over && item.y > H - 80 && item.y < H - 20 && Math.abs(item.x - x) < 58) { got++; sfx.ding(); item = drop(); if (got >= need) { over = true; win(o.win); } }
      else if (item.y > H + 20) item = drop();
      g.fillStyle = '#162447'; g.font = '800 24px system-ui'; g.fillText(`${got} de ${need}`, 420, 24);
      raf = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(raf);
  });
}
