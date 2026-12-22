// Mapamundi para elegir mundo: continentes dibujados a mano (simplificados) y un alfiler por lugar.
import { openSheet } from './modal.js';
import { sfx } from './audio.js';
import { speak } from './speech.js';
import { PLACES } from './worlds/index.js';

// Contornos aproximados [longitud, latitud]
const LAND = {
  'América del Norte': ['#ffb347', [[-168, 66], [-156, 71], [-125, 70], [-95, 72], [-82, 68], [-95, 60], [-80, 52], [-78, 62], [-64, 60], [-55, 52], [-66, 44], [-76, 35], [-81, 25], [-84, 30], [-97, 27], [-97, 21], [-90, 21], [-87, 16], [-83, 10], [-78, 9], [-85, 11], [-105, 20], [-115, 30], [-124, 40], [-124, 48], [-134, 58], [-152, 60], [-165, 55], [-158, 58]], [[-55, 60], [-22, 70], [-20, 82], [-60, 82], [-72, 77]]],
  'América del Sur': ['#7ed957', [[-78, 9], [-72, 12], [-62, 10], [-50, 0], [-35, -6], [-39, -15], [-48, -25], [-58, -38], [-65, -42], [-69, -53], [-74, -52], [-71, -30], [-70, -18], [-81, -6], [-78, 2]]],
  'Europa': ['#ff6fb0', [[-9, 37], [-6, 36], [-2, 37], [0, 39], [3, 42], [6, 43], [10, 44], [12, 42], [16, 39], [16, 38], [18, 40], [16, 42], [13, 44], [13, 46], [19, 42], [20, 40], [22, 37], [24, 38], [23, 40], [29, 41], [28, 44], [31, 46], [36, 46], [40, 44], [50, 47], [60, 55], [60, 69], [28, 71], [15, 69], [5, 62], [6, 58], [11, 59], [13, 56], [16, 56], [19, 60], [23, 63], [22, 60], [30, 60], [21, 57], [19, 54], [10, 54], [11, 56], [10, 58], [8, 56], [8, 54], [4, 52], [1, 50], [-2, 49], [-5, 48], [-1, 46], [-2, 43], [-9, 43]], [[-5, 50], [1, 51], [2, 53], [0, 54], [-2, 56], [-2, 58], [-5, 59], [-6, 56], [-3, 54], [-5, 53], [-5, 52], [-3, 51]], [[-10, 52], [-6, 52], [-6, 55], [-8, 55], [-10, 54]]],
  'África': ['#ffd23f', [[-17, 15], [-10, 30], [-6, 36], [10, 37], [20, 31], [33, 31], [37, 22], [43, 12], [51, 11], [40, -4], [40, -16], [33, -26], [25, -34], [18, -34], [12, -18], [9, 0], [8, 4], [-8, 4]], [[44, -12], [50, -15], [47, -25], [44, -23]]],
  'Asia': ['#b388ff', [[60, 69], [75, 73], [105, 77], [140, 72], [180, 68], [178, 63], [160, 60], [156, 51], [142, 54], [130, 43], [126, 35], [121, 31], [120, 23], [108, 21], [105, 9], [100, 14], [98, 8], [95, 17], [87, 22], [80, 8], [72, 20], [62, 25], [52, 27], [57, 20], [43, 12], [35, 28], [34, 36], [27, 37], [28, 41], [40, 44], [50, 47], [60, 55]], [[130, 31], [141, 36], [142, 45], [137, 37]], [[95, 5], [106, -6], [103, -5]], [[109, -3], [117, 7], [118, -3]], [[120, 15], [126, 8], [122, 19]]],
  'Oceanía': ['#4dd0e1', [[114, -22], [122, -17], [131, -12], [137, -12], [136, -17], [142, -11], [146, -19], [153, -28], [150, -37], [140, -38], [132, -32], [116, -35]], [[167, -46], [175, -41], [178, -38], [173, -35], [174, -40]], [[132, -1], [141, -3], [150, -10], [138, -8]]],
};
const VIEWS = {
  'Mundo': [-180, 180, -58, 80], 'América del Norte': [-170, -50, 5, 75], 'América del Sur': [-95, -30, -56, 16], 'Europa': [-14, 32, 34, 62],
  'África': [-22, 56, -37, 39], 'Asia': [55, 150, -5, 62], 'Oceanía': [108, 182, -48, 2],
};

export function openMap(data, current, { count, onTravel, onMissions }) {
  const s = openSheet('🌎 ¿A dónde viajamos?', '');
  let view = 'Mundo', sel = PLACES[current] ? current : null;
  const draw = () => {
    s.body.innerHTML = `<div class="row" style="justify-content:center;gap:6px">${Object.keys(VIEWS).map((v) => `<button class="mbtn ${v === view ? 'g' : 'gray'}" data-v="${v}" style="min-height:44px;font-size:16px;padding:4px 10px">${v}</button>`).join('')}</div>
      <div id="map" style="position:relative;margin:8px auto 0;border-radius:16px;overflow:hidden;border:4px solid #2d6bd6;background:#9fdcff;touch-action:manipulation"><canvas></canvas></div>
      <div id="card" style="min-height:96px;margin-top:8px"></div>`;
    s.body.querySelectorAll('[data-v]').forEach((b) => { b.onclick = () => { view = b.dataset.v; sfx.pop(); draw(); }; });
    const box = s.body.querySelector('#map'), cv = box.querySelector('canvas');
    const [x0, x1, y0, y1] = VIEWS[view];
    const maxW = Math.max(260, s.body.clientWidth - 30), maxH = Math.max(160, window.innerHeight * 0.48);
    const k = Math.min(maxW / (x1 - x0), maxH / (y1 - y0));
    const W = Math.round((x1 - x0) * k), H = Math.round((y1 - y0) * k), dpr = Math.min(window.devicePixelRatio || 1, 2);
    box.style.width = W + 'px'; box.style.height = H + 'px'; cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
    const g = cv.getContext('2d'); g.scale(dpr, dpr);
    const X = (lon) => (lon - x0) * k, Y = (lat) => (y1 - lat) * k;
    for (const [name, [color, ...polys]] of Object.entries(LAND)) {
      for (const poly of polys) { g.beginPath(); poly.forEach(([lon, lat], i) => g[i ? 'lineTo' : 'moveTo'](X(lon), Y(lat))); g.closePath(); g.fillStyle = color; g.fill(); g.lineWidth = view === name ? 3 : 1.5; g.strokeStyle = view === name ? '#223' : '#fff'; g.stroke(); }
    }
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.setLineDash([6, 6]); g.beginPath(); g.moveTo(0, Y(0)); g.lineTo(W, Y(0)); g.stroke(); g.setLineDash([]);
    g.font = '600 12px system-ui'; g.fillStyle = '#1a5a8a'; g.fillText('Ecuador', 6, Y(0) - 4);
    const NAMES = { 'América del Norte': [-108, 56], 'América del Sur': [-56, -14], 'Europa': [28, 59], 'África': [20, 6], 'Asia': [95, 50], 'Oceanía': [134, -25] };
    g.textAlign = 'center'; g.font = `800 ${view === 'Mundo' ? Math.max(11, W / 58) : 20}px system-ui`; g.lineWidth = 4; g.strokeStyle = '#fff'; g.fillStyle = '#223';
    for (const [n, [lon, lat]] of Object.entries(NAMES)) { if (view !== 'Mundo' && view !== n) continue; const px = X(lon), py = Y(view === 'Europa' ? 56 : lat); g.strokeText(n, px, py); g.fillText(n, px, py); }

    // alfileres: se separan un poco si se amontonan y una línea señala su sitio real
    const size = Math.max(30, Math.min(48, W / 18));
    const pins = Object.entries(PLACES).filter(([, p]) => p && p.lon >= x0 && p.lon <= x1 && p.lat >= y0 && p.lat <= y1).map(([id, p]) => ({ id, p, rx: X(p.lon), ry: Y(p.lat), x: X(p.lon), y: Y(p.lat) }));
    for (let it = 0; it < 120; it++) for (const a of pins) {
      for (const b of pins) { if (a === b) continue; let dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy); if (d >= size + 2) continue; if (d < 0.1) { dx = 1; dy = 0.5; d = 1.1; } const f = (size + 2 - d) / d * 0.3; a.x += dx * f; a.y += dy * f; }
      a.x = Math.max(size / 2, Math.min(W - size / 2, a.x)); a.y = Math.max(size / 2, Math.min(H - size / 2, a.y));
    }
    for (const a of pins) { g.strokeStyle = '#223'; g.lineWidth = 2; g.beginPath(); g.moveTo(a.rx, a.ry); g.lineTo(a.x, a.y); g.stroke(); g.fillStyle = '#e0242c'; g.beginPath(); g.arc(a.rx, a.ry, 3.5, 0, 7); g.fill(); }
    for (const a of pins) {
      const b = document.createElement('button'); b.dataset.p = a.id; b.setAttribute('aria-label', a.p.name);
      const done = count(a.id) === 6, here = a.id === current, on = a.id === sel;
      b.style.cssText = `position:absolute;left:${a.x - size / 2}px;top:${a.y - size / 2}px;width:${size}px;height:${size}px;padding:0;border-radius:50%;font-size:${size * 0.55}px;line-height:1;background:${done ? '#d8f8df' : '#fff'};border:${on ? '5px solid #ff2e8a' : here ? '4px solid #2d6bd6' : '2px solid #223'};box-shadow:0 2px 5px rgba(0,0,0,.35);cursor:pointer`;
      b.textContent = a.p.icon; box.appendChild(b);
      if (view !== 'Mundo') { const t = document.createElement('div'); t.textContent = a.p.name; t.style.cssText = `position:absolute;left:${a.x}px;top:${a.y + size / 2}px;transform:translateX(-50%);font:700 13px system-ui;background:rgba(255,255,255,.85);border-radius:8px;padding:0 6px;white-space:nowrap;pointer-events:none;color:#223`; box.appendChild(t); }
      b.onclick = () => { sel = a.id; sfx.pop(); speak(`${a.p.name}, ${a.p.country}. Está en ${a.p.continent}.`, 'es'); draw(); };
    }
    card();
  };
  const card = () => {
    const c = s.body.querySelector('#card');
    if (!sel) { c.innerHTML = '<p style="text-align:center;font-size:20px;margin:14px 0">Toca un dibujo del mapa para saber dónde está. Los botones de arriba acercan cada continente.</p>'; return; }
    const p = PLACES[sel], n = count(sel), here = sel === current;
    c.innerHTML = `<div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:center">
      <div style="font-size:42px">${p.icon}</div><div style="text-align:left;font-size:20px;line-height:1.3"><b style="font-size:24px">${p.name}</b> · ${p.country}<br>🧭 Continente: <b>${p.continent}</b> · ${n === 6 ? '🎓 6/6' : n + '/6'} misiones</div>
      <button class="mbtn g" id="go" style="min-height:64px">${here ? '▶ Estás aquí' : '✈️ ¡Viajar!'}</button><button class="mbtn gray" id="lst" style="min-height:64px">📋 Misiones</button></div>`;
    c.querySelector('#go').onclick = () => { sfx.fanfare(); if (here) s.close(); else onTravel(sel); };
    c.querySelector('#lst').onclick = () => { sfx.pop(); onMissions(sel); };
  };
  draw();
  return s;
}
