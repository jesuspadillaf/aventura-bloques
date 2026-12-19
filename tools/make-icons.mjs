// Genera los iconos de la app (arte propio hecho con bloques) sin librerías: node tools/make-icons.mjs
import fs from 'node:fs'; import zlib from 'node:zlib';
const S = 512, px = new Uint8Array(S * S * 4);
const hex = (h) => [(h >> 16) & 255, (h >> 8) & 255, h & 255];
function rect(x, y, w, h, c) { const [r, g, b] = hex(c); for (let j = Math.max(0, y); j < Math.min(S, y + h); j++) for (let i = Math.max(0, x); i < Math.min(S, x + w); i++) { const o = (j * S + i) * 4; px[o] = r; px[o + 1] = g; px[o + 2] = b; px[o + 3] = 255; } }
// cielo en franjas
for (let k = 0; k < 8; k++) rect(0, k * 40, S, 41, [0x19c3ff, 0x2ccdff, 0x45d6ff, 0x5fdfff, 0x7ae6ff, 0x95edff, 0xb0f3ff, 0xc9f8ff][k]);
rect(380, 50, 80, 80, 0xffe14a); rect(366, 64, 108, 52, 0xffe14a); rect(394, 36, 52, 108, 0xffe14a);          // sol
rect(0, 372, S, 140, 0x35e05a); rect(0, 372, S, 14, 0x6dff8a);                                                // pasto
rect(196, 440, 120, 72, 0xffd23f); rect(220, 420, 72, 24, 0xff9ecb);                                          // camino
rect(110, 226, 292, 170, 0xff4fa3);                                                                           // casa
for (let r = 0; r < 5; r++) { const w = 120 + r * 50; rect(256 - w / 2, 160 + r * 13, w, 14, r % 2 ? 0xff8a1f : 0xff6b3d); } // techo escalonado
rect(236, 296, 64, 100, 0x2d9cff); rect(244, 304, 48, 92, 0x6bc4ff); rect(280, 346, 8, 8, 0xffd23f);          // puerta
rect(138, 262, 64, 56, 0xfff3a8); rect(148, 272, 44, 36, 0x19d3e8);                                           // ventanas
rect(334, 262, 64, 56, 0xfff3a8); rect(344, 272, 44, 36, 0x19d3e8);
rect(48, 280, 26, 112, 0x7a3f1a); for (const [x, y, w, h] of [[10, 230, 100, 30], [28, 200, 64, 34], [20, 258, 80, 22]]) rect(x, y, w, h, 0x00c853);   // palmera
rect(404, 330, 60, 66, 0x9aa0a8); rect(396, 300, 36, 40, 0x9aa0a8); rect(388, 336, 14, 14, 0x6b6f78); rect(412, 306, 8, 8, 0x1c1410);  // perrito
function png(size) {
  const f = S / size, raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) { raw[y * (size * 4 + 1)] = 0;
    for (let x = 0; x < size; x++) for (let c = 0; c < 4; c++) { let s = 0, n = 0; for (let j = 0; j < f; j++) for (let i = 0; i < f; i++) { s += px[(((y * f + j) | 0) * S + ((x * f + i) | 0)) * 4 + c]; n++; } raw[y * (size * 4 + 1) + 1 + x * 4 + c] = s / n; } }
  const crcT = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = (b) => { let c = 0xffffffff; for (const v of b) c = crcT[(c ^ v) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(size, 0); ih.writeUInt32BE(size, 4); ih[8] = 8; ih[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
for (const [n, s] of [['icon-512.png', 512], ['icon-192.png', 192], ['apple-touch-icon.png', 256]]) fs.writeFileSync('icons/' + n, png(s === 180 ? 180 : s));
