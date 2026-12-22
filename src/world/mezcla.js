// Junta muchas formas (cajas, esferas, cilindros, arcos) en una sola malla con las sombras de contacto pintadas.
import * as THREE from '../../lib/three.module.js';

const BOX = new THREE.BoxGeometry(1, 1, 1).toNonIndexed();
const BALL = new THREE.IcosahedronGeometry(1, 1);
const CYL = new THREE.CylinderGeometry(1, 1, 1, 10).toNonIndexed();
const CONE4 = new THREE.CylinderGeometry(0, 1, 1, 4).toNonIndexed(); CONE4.rotateY(Math.PI / 4);
const CONE8 = new THREE.ConeGeometry(1, 1, 8).toNonIndexed();
const HIP = new THREE.CylinderGeometry(0.55, 1, 1, 4).toNonIndexed(); HIP.rotateY(Math.PI / 4); // tejado de buhardilla
const R2 = Math.SQRT1_2;

export function mezclador() {
  const pos = [], nor = [], col = [];
  const m = new THREE.Matrix4(), nm = new THREE.Matrix3(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), n = new THREE.Vector3(), c = new THREE.Color();
  function put(geo, color, x, y, z, sx, sy, sz, ry = 0, rx = 0, rz = 0) {
    e.set(rx, ry, rz, 'YXZ'); q.setFromEuler(e);
    m.compose(v.set(x, y, z), q, n.set(sx, sy, sz)); nm.getNormalMatrix(m); c.set(color);
    const P = geo.attributes.position, N = geo.attributes.normal;
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(m); n.fromBufferAttribute(N, i).applyMatrix3(nm).normalize();
      const sombra = 0.68 + 0.32 * Math.min(1, Math.max(0, v.y / 3.2)) - (n.y < -0.5 ? 0.14 : 0); // más oscuro abajo y por debajo
      pos.push(v.x, v.y, v.z); nor.push(n.x, n.y, n.z); col.push(c.r * sombra, c.g * sombra, c.b * sombra);
    }
  }
  const api = {
    put,
    ico: BALL, cilindro: CYL, cono4: CONE4, cono8: CONE8, tejado: HIP,
    box: (w, h, d, color, x, y, z, ry, rx, rz) => put(BOX, color, x, y, z, w, h, d, ry, rx, rz),
    ball: (r, color, x, y, z, sy = 1) => put(BALL, color, x, y, z, r, r * sy, r),
    cyl: (r, h, color, x, y, z) => put(CYL, color, x, y, z, r, h, r),
    /** Barra recta entre dos puntos. */
    beam(a, b, t, color) {
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], len = Math.hypot(dx, dy, dz);
      const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx, dy, dz).normalize());
      const eu = new THREE.Euler().setFromQuaternion(quat, 'YXZ');
      put(BOX, color, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, t, len, t, eu.y, eu.x, eu.z);
    },
    /** Forma plana con grosor (arcos, frontones). */
    extrude(shape, depth, color, x, y, z, ry = 0) {
      const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 10 }); g.translate(0, 0, -depth / 2);
      const ng = g.index ? g.toNonIndexed() : g; put(ng, color, x, y, z, 1, 1, 1, ry);
    },
    build(scene) {
      if (!pos.length) return;
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      const mesh = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true }));
      mesh.castShadow = true; mesh.receiveShadow = true; scene.add(mesh);
    },
  };
  return api;
}

