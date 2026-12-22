// Aspecto "suave" (de prueba): piezas con bordes redondeados, cielo con nubes, pasto y agua que se mueve.
// Se activa por mundo con `suave: true` en su ficha.
import * as THREE from '../../lib/three.module.js';

export const suave = { activo: false, suelos: [] };

const cache = new Map();
/** Caja redondeada en tamaño unidad: al escalarla por (w,h,d) las esquinas quedan parejas. null si es muy fina. */
export function redonda(w, h, d) {
  const min = Math.min(w, h, d); if (!suave.activo || min < 0.3) return null;
  const key = `${w.toFixed(2)},${h.toFixed(2)},${d.toFixed(2)}`;
  let g = cache.get(key); if (g) return g;
  const r = Math.min(0.24, min * 0.32), size = [w, h, d];
  g = new THREE.BoxGeometry(1, 1, 1, 3, 3, 3);
  const P = g.attributes.position, N = g.attributes.normal, v = [0, 0, 0], n = [0, 0, 0];
  for (let i = 0; i < P.count; i++) {
    const src = [P.getX(i), P.getY(i), P.getZ(i)];
    for (let a = 0; a < 3; a++) {
      const half = size[a] / 2, core = half - r;
      v[a] = Math.abs(src[a]) > 0.4 ? Math.sign(src[a]) * half : Math.sign(src[a]) * core;
      n[a] = v[a] - Math.max(-core, Math.min(core, v[a]));
    }
    const len = Math.hypot(n[0], n[1], n[2]) || 1;
    for (let a = 0; a < 3; a++) { const c = size[a] / 2 - r; n[a] /= len; v[a] = Math.max(-c, Math.min(c, v[a])) + n[a] * r; }
    P.setXYZ(i, v[0] / w, v[1] / h, v[2] / d);
    const nx = n[0] * w, ny = n[1] * h, nz = n[2] * d, l = Math.hypot(nx, ny, nz) || 1;
    N.setXYZ(i, nx / l, ny / l, nz / l);
  }
  cache.set(key, g); return g;
}

const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/** Cielo con degradado, nubes, luz cálida, matas de pasto y brillo sobre el agua. Sirve para cualquier mundo ya construido.
 *  Devuelve update(dt). `heightAt` evita poner pasto o agua donde el terreno sube. */
export function ambientar(scene, heightAt = () => 0) {
  if (!suave.activo) return () => {};
  const rand = rng(11), anims = [];
  const sky = scene.background && scene.background.isColor ? scene.background.clone() : new THREE.Color(0x8fd0ff);
  const c = document.createElement('canvas'); c.width = 4; c.height = 256; const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#' + sky.clone().multiplyScalar(0.72).getHexString()); grad.addColorStop(0.55, '#' + sky.getHexString()); grad.addColorStop(1, '#fff3dc');
  g.fillStyle = grad; g.fillRect(0, 0, 4, 256);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; scene.background = tex;

  scene.traverse((o) => {
    if (o.isHemisphereLight) { o.color.set(0xdcecff); o.groundColor.set(0xd8b98a); o.intensity = 1.15; }
    else if (o.isDirectionalLight) { o.color.set(0xffe3b0); o.intensity = 2.3; o.shadow.radius = 3; }
  });

  const puff = new THREE.IcosahedronGeometry(1, 2), white = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x9fb4cc, fog: false });
  for (let i = 0; i < 9; i++) {
    const cloud = new THREE.Group(), x = (rand() - 0.5) * 240, z = -90 - rand() * 90, y = 34 + rand() * 24;
    for (let k = 0; k < 5; k++) { const m = new THREE.Mesh(puff, white); const s = 3 + rand() * 3 - Math.abs(k - 2); m.scale.set(s * 1.3, s * 0.8, s); m.position.set((k - 2) * 4, rand() * 1.5, rand() * 2); cloud.add(m); }
    cloud.position.set(x, y, z); scene.add(cloud);
    anims.push((dt) => { cloud.position.x += dt * 0.8; if (cloud.position.x > 140) cloud.position.x = -140; });
  }

  // qué hay en la superficie de cada punto (el suelo plano más alto)
  const col = new THREE.Color();
  const arriba = (x, z) => { let best = null; for (const f of suave.suelos) if (x > f.x0 && x < f.x1 && z > f.z0 && z < f.z1 && (!best || f.y > best.y)) best = f; return best; };
  const esVerde = (f) => { col.setHex(f.c, THREE.LinearSRGBColorSpace); return col.g > col.r * 1.4 && col.g > col.b * 1.4; };
  const esAgua = (f) => { col.setHex(f.c, THREE.LinearSRGBColorSpace); return col.b > col.r * 2.5 && col.g > col.r * 1.8; };

  const blade = new THREE.ConeGeometry(0.09, 0.45, 4); blade.translate(0, 0.22, 0);
  const grass = new THREE.InstancedMesh(blade, new THREE.MeshLambertMaterial({ color: 0xffffff }), 1800);
  const o = new THREE.Object3D(), tint = new THREE.Color(); let n = 0;
  for (let i = 0; i < 3000 && n < 1800; i++) {
    const x = (rand() - 0.5) * 116, z = (rand() - 0.5) * 116, f = arriba(x, z); if (!f || !esVerde(f) || heightAt(x, z) > 0.05) continue;
    tint.setHSL(0.3 + rand() * 0.05, 0.55, 0.36 + rand() * 0.14);
    for (let k = 0; k < 3 && n < 1800; k++, n++) { o.position.set(x + (rand() - 0.5) * 0.4, f.y - 0.02, z + (rand() - 0.5) * 0.4); o.rotation.set((rand() - 0.5) * 0.5, 0, (rand() - 0.5) * 0.5); o.scale.setScalar(0.7 + rand() * 0.7); o.updateMatrix(); grass.setMatrixAt(n, o.matrix); grass.setColorAt(n, tint); }
  }
  grass.count = n; grass.receiveShadow = true; if (n) scene.add(grass);

  const agua = new THREE.MeshPhongMaterial({ color: 0x5fd0ff, specular: 0xffffff, shininess: 70, transparent: true, opacity: 0.5, flatShading: true });
  for (const f of suave.suelos) {
    const w = f.x1 - f.x0, d = f.z1 - f.z0; if (w * d < 24 || !esAgua(f) || heightAt((f.x0 + f.x1) / 2, (f.z0 + f.z1) / 2) > 0.05) continue;
    if (arriba((f.x0 + f.x1) / 2, (f.z0 + f.z1) / 2).y > f.y + 0.01) continue; // solo la capa de arriba: dos ondas cruzadas parpadean
    const geo = new THREE.PlaneGeometry(w, d, Math.min(60, Math.ceil(w / 2)), Math.min(60, Math.ceil(d / 2))); geo.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(geo, agua); m.position.set((f.x0 + f.x1) / 2, f.y + 0.09, (f.z0 + f.z1) / 2); scene.add(m);
    const P = geo.attributes.position;
    anims.push((dt, t) => { for (let i = 0; i < P.count; i++) P.setY(i, Math.sin(P.getX(i) * 0.9 + t * 1.8) * 0.035 + Math.cos(P.getZ(i) * 1.3 + t * 1.4) * 0.03); P.needsUpdate = true; });
  }
  let t = 0;
  return (dt) => { t += dt; for (const a of anims) a(dt, t); };
}
