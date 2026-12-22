// Convierte la ficha corta de un país en la ficha completa que usan el motor y las misiones. Sin imports (solo datos).
// Disposición común: A noroeste, B noreste, C oeste, D este, E sur. La plaza y la entrada están en el centro.
const AT = [[-32, -34], [32, -34], [-39, 26], [39, 26], [0, 47]];
const RECT = [[-51, -51, -14, -16], [14, -51, 51, -16], [-52, 17, -20, 40], [20, 17, 52, 40], [-17, 30, 17, 57]];
const SPOT = { a: { x: -32, z: -19 }, b: { x: 32, z: -19 }, c: { x: -28, z: 26 }, d: { x: 28, z: 26 }, e: { x: 0, z: 36 }, party: { x: -20, z: -3 } };
const BOARD = [[-42, -18, 0], [42, -18, 0], [-27, 35, Math.PI / 2], [27, 35, -Math.PI / 2], [10, 35, Math.PI]];
const KEYS = ['a', 'b', 'c', null, 'd', 'e'];

/** Franjas de una bandera: dir 'h' o 'v'. parts = [[color, proporción], …] */
export const stripes = (dir, parts) => (g, w, h) => {
  const tot = parts.reduce((s, p) => s + (p[1] || 1), 0); let at = 0;
  for (const [c, n = 1] of parts) { g.fillStyle = c; if (dir === 'h') g.fillRect(0, (at / tot) * h, w, (n / tot) * h + 1); else g.fillRect((at / tot) * w, 0, (n / tot) * w + 1, h); at += n; }
};
export const disc = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
export const star = (g, x, y, r, c, points = 5) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < points * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / points, rr = i % 2 ? r * 0.42 : r; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); };

export function define(s) {
  const id = s.id;
  s.zones = s.places.map((p, i) => ({ id: `${id}_${'abcde'[i]}`, name: p.name, icon: p.icon, color: p.color, rect: RECT[i] }))
    .concat([{ id: `${id}_plaza`, name: `Plaza de ${s.name}`, icon: s.icon, color: '#ff4fa3', rect: [-11, 2, 11, 23] }]);
  s.spots = Object.assign({}, SPOT, s.spots || {});
  const extra = s.build;
  s.build = (k) => {
    s.places.forEach((p, i) => { p.build(k, AT[i][0], AT[i][1]); const [x, z, ry] = BOARD[i]; k.board(p.name, p.sub, x, z, ry); });
    if (extra) extra(k);
  };
  s.missions.forEach((m, i) => { if (KEYS[i]) m.spot = KEYS[i]; });
  return s;
}
