// Agrupa miles de cubos estáticos en pocas mallas (muy importante para los 60 cuadros por segundo del iPad).
import * as THREE from '../../lib/three.module.js';
import { redonda, suave } from './suave.js';
import { mezclador } from './mezcla.js';

export function createBatch({ basic = false } = {}) {
  const proto = new THREE.BoxGeometry(1, 1, 1);
  const BP = proto.attributes.position.array, BN = proto.attributes.normal.array, BI = proto.index.array;
  const mix = mezclador();
  const planos = []; // suelos ya puestos
  /** Dos suelos de distinto color a la misma altura parpadean: el que se pone después queda un pelo más arriba. */
  function separar(w, h, d, x, y, z, c) {
    const x0 = x - w / 2, x1 = x + w / 2, z0 = z - d / 2, z1 = z + d / 2;
    const debajo = planos.filter((p) => p.c !== c && x1 - p.x0 > 0.05 && p.x1 - x0 > 0.05 && z1 - p.z0 > 0.05 && p.z1 - z0 > 0.05);
    const base = y + h / 2, choca = (t) => debajo.find((p) => Math.abs(p.y - t) < 0.012);
    let top = base, p = choca(top);
    // se respeta quién iba encima: el que era más bajo baja un poco más; si no, sube
    let paso = p && base < p.base ? -0.013 : 0.013;
    for (let n = 0; n < 12 && p; n++) { if (top + paso < 0.016) paso = 0.013; top += paso; p = choca(top); }
    planos.push({ x0, x1, z0, z1, y: top, base, c });
    return top - h / 2;
  }
  const lists = { cast: { p: [], n: [], c: [], i: [], count: 0 }, flat: { p: [], n: [], c: [], i: [], count: 0 } };
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), t = new THREE.Vector3();
  const nm = new THREE.Matrix3(), v = new THREE.Vector3(), col = new THREE.Color();

  /** Un cubo escalado (w,h,d) con centro en (x,y,z). o: { cast:false, rx, ry, rz } */
  function add(w, h, d, color, x, y, z, o = {}) {
    const L = o.cast === false ? lists.flat : lists.cast;
    const suelo = !basic && o.cast === false && h < 0.3 && !o.rx && !o.rz;
    if (suelo) { col.set(color); y = separar(w, h, d, x, y, z, col.getHex()); }
    e.set(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ'); q.setFromEuler(e);
    m4.compose(t.set(x, y, z), q, s.set(w, h, d)); nm.getNormalMatrix(m4); col.set(color);
    // el suelo y las calles (sin sombra propia) se quedan planos para no dejar ranuras
    const soft = !basic && o.cast !== false ? redonda(w, h, d) : null;
    const P = soft ? soft.attributes.position.array : BP, N = soft ? soft.attributes.normal.array : BN, I = soft ? soft.index.array : BI, verts = P.length / 3;
    const pintar = suave.activo && !basic && o.cast !== false;
    if (suave.activo && suelo) suave.suelos.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, y: y + h / 2, c: col.getHex() });
    for (let k = 0; k < verts; k++) {
      v.set(P[k * 3], P[k * 3 + 1], P[k * 3 + 2]).applyMatrix4(m4); L.p.push(v.x, v.y, v.z);
      v.set(N[k * 3], N[k * 3 + 1], N[k * 3 + 2]).applyMatrix3(nm).normalize(); L.n.push(v.x, v.y, v.z);
      const luz = pintar ? 0.7 + 0.3 * Math.min(1, Math.max(0, L.p[L.p.length - 2] / 3.2)) : 1; // más oscuro junto al suelo
      L.c.push(col.r * luz, col.g * luz, col.b * luz);
    }
    for (let k = 0; k < I.length; k++) L.i.push(L.count + I[k]);
    L.count += verts;
  }

  function build(scene) {
    mix.build(scene);
    const meshes = [];
    for (const key of ['cast', 'flat']) {
      const L = lists[key]; if (!L.count) continue;
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(L.p, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(L.n, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(L.c, 3));
      g.setIndex(L.count > 65535 ? new THREE.Uint32BufferAttribute(L.i, 1) : new THREE.Uint16BufferAttribute(L.i, 1));
      g.computeBoundingSphere();
      const mat = basic ? new THREE.MeshBasicMaterial({ vertexColors: true }) : new THREE.MeshLambertMaterial({ vertexColors: true });
      const m = new THREE.Mesh(g, mat);
      m.castShadow = key === 'cast' && !basic; m.receiveShadow = !basic;
      scene.add(m); meshes.push(m);
    }
    return meshes;
  }
  return { add, build, mix, count: () => (lists.cast.count + lists.flat.count) / 24 };
}
