// Aspecto "suave" (de prueba): piezas con bordes redondeados, cielo con nubes, pasto y agua que se mueve.
// Se activa por mundo con `suave: true` en su ficha.
import * as THREE from '../../lib/three.module.js';

export const suave = { activo: false };

const cache = new Map();
/** Caja redondeada en tamaño unidad: al escalarla por (w,h,d) las esquinas quedan parejas. null si es muy fina. */
export function redonda(w, h, d) {
  const min = Math.min(w, h, d); if (!suave.activo || min < 0.15) return null;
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

/** Cielo con degradado, nubes, matas de pasto y brillo que se mueve sobre el agua. */
export function ambientar(scene, { sky, anims, rand, free, waters }) {
  const c = document.createElement('canvas'); c.width = 4; c.height = 256; const g = c.getContext('2d');
  const top = new THREE.Color(sky).multiplyScalar(0.72), grad = g.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#' + top.getHexString()); grad.addColorStop(0.55, '#' + new THREE.Color(sky).getHexString()); grad.addColorStop(1, '#fff3dc');
  g.fillStyle = grad; g.fillRect(0, 0, 4, 256);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; scene.background = tex;

  const puff = new THREE.IcosahedronGeometry(1, 2), white = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x9fb4cc, fog: false });
  for (let i = 0; i < 9; i++) {
    const cloud = new THREE.Group(), x = (rand() - 0.5) * 240, z = -90 - rand() * 90, y = 24 + rand() * 22;
    for (let k = 0; k < 5; k++) { const m = new THREE.Mesh(puff, white); const s = 3 + rand() * 3 - Math.abs(k - 2); m.scale.set(s * 1.3, s * 0.8, s); m.position.set((k - 2) * 4, rand() * 1.5, rand() * 2); cloud.add(m); }
    cloud.position.set(x, y, z); scene.add(cloud);
    anims.push((dt) => { cloud.position.x += dt * 0.8; if (cloud.position.x > 140) cloud.position.x = -140; });
  }

  const blade = new THREE.ConeGeometry(0.09, 0.45, 4); blade.translate(0, 0.22, 0);
  const grass = new THREE.InstancedMesh(blade, new THREE.MeshLambertMaterial({ color: 0xffffff }), 1800);
  const o = new THREE.Object3D(), col = new THREE.Color(); let n = 0;
  for (let i = 0; i < 4000 && n < 1800; i++) {
    const x = (rand() - 0.5) * 116, z = (rand() - 0.5) * 116; if (!free(x, z, 0.4)) continue;
    col.setHSL(0.3 + rand() * 0.05, 0.55, 0.36 + rand() * 0.14);
    for (let k = 0; k < 3 && n < 1800; k++, n++) { o.position.set(x + (rand() - 0.5) * 0.4, 0, z + (rand() - 0.5) * 0.4); o.rotation.set((rand() - 0.5) * 0.5, 0, (rand() - 0.5) * 0.5); o.scale.setScalar(0.7 + rand() * 0.7); o.updateMatrix(); grass.setMatrixAt(n, o.matrix); grass.setColorAt(n, col); }
  }
  grass.count = n; grass.receiveShadow = true; scene.add(grass);

  for (const [x0, z0, x1, z1] of waters) {
    const w = x1 - x0, d = z1 - z0, geo = new THREE.PlaneGeometry(w, d, Math.ceil(w / 2), Math.ceil(d / 2)); geo.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(geo, new THREE.MeshPhongMaterial({ color: 0x5fd0ff, specular: 0xffffff, shininess: 70, transparent: true, opacity: 0.55, flatShading: true }));
    m.position.set((x0 + x1) / 2, 0.11, (z0 + z1) / 2); scene.add(m);
    const P = geo.attributes.position;
    anims.push((dt, t) => { for (let i = 0; i < P.count; i++) P.setY(i, Math.sin(P.getX(i) * 0.9 + t * 1.8) * 0.035 + Math.cos(P.getZ(i) * 1.3 + t * 1.4) * 0.03); P.needsUpdate = true; });
  }
}
