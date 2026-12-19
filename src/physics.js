// Colisiones simples: un círculo (jugadora, perro) contra cajas alineadas a los ejes.
// Cada caja: { minX, maxX, minZ, maxZ, h } — se puede saltar por encima si la altura (y) supera h.

export function collideCircle(pos, r, colliders, y = pos.y) {
  for (const c of colliders) {
    if (y > c.h - 0.05) continue;
    const cx = Math.max(c.minX, Math.min(pos.x, c.maxX));
    const cz = Math.max(c.minZ, Math.min(pos.z, c.maxZ));
    const ox = pos.x - cx, oz = pos.z - cz;
    const d2 = ox * ox + oz * oz;
    if (d2 >= r * r) continue;
    if (d2 > 1e-6) {
      const d = Math.sqrt(d2);
      pos.x = cx + ox / d * r; pos.z = cz + oz / d * r;
    } else {
      const l = pos.x - c.minX, rr = c.maxX - pos.x, t = pos.z - c.minZ, b = c.maxZ - pos.z;
      const m = Math.min(l, rr, t, b);
      if (m === l) pos.x = c.minX - r; else if (m === rr) pos.x = c.maxX + r;
      else if (m === t) pos.z = c.minZ - r; else pos.z = c.maxZ + r;
    }
  }
}
