// Versiones con más detalle de las piezas que comparten los mundos: casas con ventanas y tejado,
// cúpulas y cilindros redondos, árboles, palmeras y montañas. Todo va a la malla única del lote.

const tono = (c, f) => { const r = Math.min(255, ((c >> 16) & 255) * f), g = Math.min(255, ((c >> 8) & 255) * f), b = Math.min(255, (c & 255) * f); return (r << 16) | (g << 8) | (b | 0); };

/** Árbol de copa redonda. */
export function frondoso(m, x, z, s, leaf) {
  m.cyl(0.32 * s, 3.2 * s, 0x8a5a32, x, 1.6 * s, z);
  m.ball(2.1 * s, leaf, x, 4.4 * s, z, 0.85); m.ball(1.5 * s, tono(leaf, 1.18), x + 0.9 * s, 5.4 * s, z + 0.4 * s); m.ball(1.4 * s, tono(leaf, 0.85), x - 1 * s, 5 * s, z - 0.4 * s);
}
export function palmera(m, x, z, h) {
  let px = x, py = 0;
  for (let i = 0; i < h; i++) { const nx = x + Math.sin(i * 0.5) * 0.3; m.beam([px, py, z], [nx, i + 1.05, z], 0.5 - i * 0.025, i % 2 ? 0x9a6a3a : 0x86592f); px = nx; py = i + 1; }
  for (let k = 0; k < 8; k++) {
    const a = k / 8 * Math.PI * 2, s = Math.sin(a), c = Math.cos(a), verde = k % 2 ? 0x3fae4a : 0x2e9440;
    m.put(m.ico, verde, px + s * 1.15, py + 0.15, z + c * 1.15, 0.45, 0.1, 1.3, a, 0.25); m.put(m.ico, verde, px + s * 2.6, py - 0.6, z + c * 2.6, 0.32, 0.08, 1, a, 0.75);
  }
  m.ball(0.3, 0x8a5a2b, px + 0.3, py - 0.25, z + 0.2); m.ball(0.3, 0xc98a2b, px - 0.25, py - 0.3, z - 0.15);
}

/** Cambia las piezas del motor de países por sus versiones detalladas. */
export function mejorar(k, S) {
  const m = S.mix, { solid, rand } = k;

  k.house = (x, z, w, h, d, c, roof) => {
    S.add(w, h, d, c, x, h / 2, z); solid(x, z, w, d, 99);
    const casa = h >= 3 && w >= 2.5 && d >= 2.5;
    if (casa) {
      m.box(w + 0.25, 0.3, d + 0.25, tono(c, 0.8), x, 0.15, z); m.box(w + 0.3, 0.22, d + 0.3, tono(c, 1.12), x, h - 0.12, z);
      for (const [largo, cx, cz, ry] of [[w, x, z + d / 2 + 0.04, 0], [w, x, z - d / 2 - 0.04, Math.PI], [d, x + w / 2 + 0.04, z, Math.PI / 2], [d, x - w / 2 - 0.04, z, -Math.PI / 2]]) {
        const n = Math.floor((largo - 0.6) / 2), ex = Math.cos(ry), ez = -Math.sin(ry);
        for (let i = 0; i < n; i++) for (let y = 1.7; y < h - 0.9; y += 2.1) {
          const u = (i - (n - 1) / 2) * 2, px = cx + ex * u, pz = cz + ez * u, fx = Math.sin(ry) * 0.04, fz = Math.cos(ry) * 0.04;
          m.box(1, 1.3, 0.08, tono(c, 1.2), px, y, pz, ry); m.box(0.74, 1.05, 0.08, 0x4a6c9c, px + fx, y, pz + fz, ry); m.box(0.07, 1.05, 0.06, 0xfff8ea, px + fx * 2.2, y, pz + fz * 2.2, ry);
          m.box(1.1, 0.12, 0.25, tono(c, 0.78), px, y - 0.72, pz, ry);
        }
      }
    }
    if (roof == null) return;
    m.box(w + 0.45, 0.3, d + 0.45, tono(roof, 0.85), x, h + 0.15, z);
    if (casa && w <= 15 && d <= 15) { const alto = Math.min(1.7, Math.min(w, d) * 0.28); m.put(m.tejado, roof, x, h + 0.3 + alto / 2, z, (w + 0.2) * Math.SQRT1_2, alto, (d + 0.2) * Math.SQRT1_2); m.box(w * 0.55, 0.14, d * 0.55, tono(roof, 0.8), x, h + 0.34 + alto, z); }
    else m.box(w + 0.1, 0.2, d + 0.1, roof, x, h + 0.4, z);
  };

  k.dome = (x, y, z, r, c, tip) => {
    for (let i = 0; i < 6; i++) { const a = (i / 6) * 1.45, b = ((i + 1) / 6) * 1.45; m.put(m.cilindro, c, x, y + (i + 0.5) * r / 4.2, z, r * (Math.cos(a) + Math.cos(b)) / 2, r / 4.2, r * (Math.cos(a) + Math.cos(b)) / 2); }
    m.ball(r * 0.16, c, x, y + r * 1.43, z);
    if (tip != null) { m.cyl(0.12, r * 0.7, tip, x, y + r * 1.7, z); m.ball(0.34, tip, x, y + r * 2.05, z); }
  };

  k.drum = (x, y, z, r, h, c) => { m.cyl(r * 1.05, h, c, x, y + h / 2, z); if (h > 2) { m.cyl(r * 1.2, 0.25, tono(c, 0.85), x, y + 0.12, z); m.cyl(r * 1.2, 0.25, tono(c, 1.12), x, y + h - 0.12, z); } };

  k.tree = (x, z, leaf, s = 1) => { frondoso(m, x, z, s * 0.85, leaf); solid(x, z, 0.9 * s, 0.9 * s, 99); };
  k.oak = (x, z, s = 1) => { frondoso(m, x, z, s, 0x3f9e48); solid(x, z, 1.0 * s, 1.0 * s, 99); };
  k.palm = (x, z, h = 6) => { palmera(m, x, z, h); solid(x, z, 0.8, 0.8, 99); };
  k.pine = (x, z, s = 1) => { m.cyl(0.28 * s, 2 * s, 0x6b4a2a, x, s, z); [2, 1.6, 1.2, 0.75].forEach((r, i) => m.put(m.cono8, i % 2 ? 0x2a7a4a : 0x216040, x, (2.6 + i * 1.3) * s, z, r * s, 2.1 * s, r * s)); solid(x, z, 0.9 * s, 0.9 * s, 99); };

  k.mountain = (x, z, base, h, c, snow) => {
    const picos = [[0, 0, 1], [-0.3, 0.06, 0.66], [0.32, -0.04, 0.72]];
    for (const [dx, dz, f] of picos) {
      const px = x + dx * base, pz = z + dz * base + (rand() - 0.5) * 3, r = base * 0.48 * f, hh = h * f;
      m.put(m.cono8, f === 1 ? c : tono(c, f < 0.7 ? 1.1 : 0.9), px, hh / 2, pz, r, hh, r * 0.8, rand() * 6);
      if (snow && f === 1) m.put(m.cono8, snow, px, hh * 0.86, pz, r * 0.29, hh * 0.29, r * 0.24);
    }
  };
}
