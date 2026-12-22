// Utilidades de bloques y constructor de personas de cubos (jugadoras, mamá, papá, hermana).
import * as THREE from '../../lib/three.module.js';
import { COLORS } from '../config.js';
import { redonda } from '../world/suave.js';

const mats = new Map();
export function mat(color) {
  let m = mats.get(color);
  if (!m) { m = new THREE.MeshLambertMaterial({ color }); mats.set(color, m); }
  return m;
}

const unit = new THREE.BoxGeometry(1, 1, 1);

// Número 10 para la espalda de las camisetas de fútbol (sin escudos ni marcas: solo colores y número).
const numTex = new Map();
function numberPlane(txt, color) {
  let t = numTex.get(txt + color);
  if (!t) {
    const c = document.createElement('canvas'); c.width = 128; c.height = 128; const g = c.getContext('2d');
    g.fillStyle = '#' + color.toString(16).padStart(6, '0'); g.font = '900 96px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 64, 70);
    t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; numTex.set(txt + color, t);
  }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), new THREE.MeshBasicMaterial({ map: t, transparent: true }));
  m.rotation.y = Math.PI; return m;
}
export const JERSEYS = {
  miami: { shirt: 0xf5a0c4, bottom: 0x1b1b1f, num: 0x1b1b1f },
  barca: { shirt: 0x004d98, bottom: 0x1b2a5c, stripe: 0xa50044, num: 0xedbb00 },
};

/** Un bloque de tamaño (w,h,d) con su centro en (x,y,z). */
export function block(w, h, d, color, x = 0, y = 0, z = 0, shadow = true) {
  const m = new THREE.Mesh(redonda(w, h, d) || unit, mat(color));
  m.scale.set(w, h, d);
  m.position.set(x, y, z);
  m.castShadow = shadow;
  m.receiveShadow = true;
  return m;
}

/**
 * Persona de bloques. El frente mira hacia +Z.
 * opts: { shirt, bottom, skin, hair, hairStyle, accessory, accColor, dress, beard, height }
 */
export function buildPerson(opts = {}) {
  const o = Object.assign({
    shirt: COLORS.pink, bottom: COLORS.blue, skin: COLORS.skin, hair: COLORS.hairBrown,
    hairStyle: 'coletas', shoes: COLORS.yellow, accessory: 'none', accColor: 0xff3b3b, dress: false, beard: false, height: 1,
  }, opts);
  const J = JERSEYS[o.jersey];
  if (J) { o.shirt = J.shirt; o.bottom = J.bottom; o.dress = false; }
  const root = new THREE.Group();
  const g = new THREE.Group(); g.scale.setScalar(o.height); root.add(g);

  const legL = new THREE.Group(); legL.position.set(-0.17, 0.62, 0);
  legL.add(block(0.3, 0.62, 0.3, o.skin, 0, -0.31, 0));
  legL.add(block(0.32, 0.18, 0.34, o.shoes, 0, -0.56, 0.02));
  const legR = legL.clone(); legR.position.x = 0.17;
  g.add(legL, legR);

  if (o.dress) g.add(block(0.92, 0.55, 0.55, o.bottom, 0, 0.62, 0));
  else g.add(block(0.74, 0.2, 0.4, o.bottom, 0, 0.7, 0));
  g.add(block(0.74, 0.5, 0.4, o.shirt, 0, 1.05, 0));
  if (J) {
    if (J.stripe) for (const sx of [-0.148, 0.148]) g.add(block(0.148, 0.5, 0.42, J.stripe, sx, 1.05, 0, false));
    else g.add(block(0.76, 0.06, 0.42, 0x1b1b1f, 0, 1.28, 0, false));
    const n = numberPlane('10', J.num); n.position.set(0, 1.05, -0.212); g.add(n);
  }

  const armL = new THREE.Group(); armL.position.set(-0.5, 1.26, 0);
  armL.add(block(0.24, 0.3, 0.26, J && J.stripe ? J.stripe : o.shirt, 0, -0.1, 0));
  armL.add(block(0.22, 0.34, 0.24, o.skin, 0, -0.42, 0));
  const armR = armL.clone(); armR.position.x = 0.5;
  g.add(armL, armR);

  const head = new THREE.Group(); head.position.set(0, 1.62, 0);
  head.add(block(0.56, 0.52, 0.52, o.skin, 0, 0, 0));
  head.add(block(0.1, 0.12, 0.04, 0x2b1b12, -0.14, 0.04, 0.27, false));
  head.add(block(0.1, 0.12, 0.04, 0x2b1b12, 0.14, 0.04, 0.27, false));
  head.add(block(0.2, 0.05, 0.04, 0xd8434f, 0, -0.14, 0.27, false));
  head.add(block(0.1, 0.06, 0.04, 0xff8fa8, -0.24, -0.06, 0.27, false));
  head.add(block(0.1, 0.06, 0.04, 0xff8fa8, 0.24, -0.06, 0.27, false));
  if (o.beard) head.add(block(0.5, 0.2, 0.1, o.hair, 0, -0.2, 0.26));

  // ---- peinados
  const H = o.hair, st = o.hairStyle;
  head.add(block(0.62, 0.16, 0.58, H, 0, 0.3, -0.02));                       // pelo arriba
  if (st === 'puas') {
    head.add(block(0.62, 0.3, 0.1, H, 0, 0.14, -0.3));
    for (const px of [-0.2, 0, 0.2]) head.add(block(0.14, 0.2, 0.14, H, px, 0.46, 0));
  } else if (st === 'flequillo') {
    head.add(block(0.62, 0.3, 0.1, H, 0, 0.14, -0.3)); head.add(block(0.58, 0.12, 0.08, H, 0, 0.22, 0.28));
  } else if (st === 'corto') {
    head.add(block(0.62, 0.3, 0.1, H, 0, 0.14, -0.3));
  } else {
    head.add(block(0.62, 0.42, 0.14, H, 0, 0.08, -0.3));                     // pelo atrás
  }
  if (st === 'coletas') {
    head.add(block(0.14, 0.34, 0.14, H, -0.4, -0.05, -0.12)); head.add(block(0.14, 0.34, 0.14, H, 0.4, -0.05, -0.12));
    head.add(block(0.16, 0.12, 0.16, COLORS.magenta, -0.4, 0.16, -0.12)); head.add(block(0.16, 0.12, 0.16, COLORS.magenta, 0.4, 0.16, -0.12));
  } else if (st === 'cola') {
    head.add(block(0.16, 0.6, 0.16, H, 0, -0.1, -0.42)); head.add(block(0.2, 0.1, 0.2, COLORS.magenta, 0, 0.18, -0.4));
  } else if (st === 'mono') {
    head.add(block(0.3, 0.3, 0.3, H, 0, 0.5, -0.12)); head.add(block(0.34, 0.08, 0.34, COLORS.magenta, 0, 0.36, -0.12));
  } else if (st === 'suelto' || st === 'largo') {
    const len = st === 'largo' ? 1.0 : 0.8;
    head.add(block(0.64, len, 0.14, H, 0, 0.08 - (len - 0.42) / 2, -0.3));
    head.add(block(0.1, 0.5, 0.34, H, -0.33, 0.04, -0.06)); head.add(block(0.1, 0.5, 0.34, H, 0.33, 0.04, -0.06));
  }

  // ---- accesorios
  const A = o.accessory, ac = o.accColor;
  if (A === 'lazo') {
    head.add(block(0.16, 0.16, 0.1, 0xff3b8e, 0.18, 0.42, 0.12)); head.add(block(0.16, 0.16, 0.1, 0xff3b8e, 0.34, 0.42, 0.12)); head.add(block(0.1, 0.1, 0.12, 0xffd23f, 0.26, 0.42, 0.12));
  } else if (A === 'gafas') {
    head.add(block(0.56, 0.12, 0.05, 0x222222, 0, 0.05, 0.28, false)); head.add(block(0.2, 0.16, 0.06, 0xffd23f, -0.14, 0.05, 0.29, false)); head.add(block(0.2, 0.16, 0.06, 0xffd23f, 0.14, 0.05, 0.29, false));
  } else if (A === 'gorra') {
    head.add(block(0.66, 0.16, 0.62, ac, 0, 0.4, -0.01)); head.add(block(0.5, 0.05, 0.3, ac, 0, 0.34, 0.44));
  } else if (A === 'corona') {
    const cols = [0xff4fa3, 0xffd23f, 0xff8a1f, 0xa855f7, 0xff3b3b, 0xffffff];
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; head.add(block(0.14, 0.14, 0.14, cols[i % cols.length], Math.cos(a) * 0.34, 0.4, Math.sin(a) * 0.32, false)); }
  } else if (A === 'sombrero') {
    head.add(block(1.0, 0.06, 1.0, 0xffd23f, 0, 0.4, 0)); head.add(block(0.58, 0.26, 0.58, 0xffd23f, 0, 0.55, 0)); head.add(block(0.6, 0.08, 0.6, 0xff3b3b, 0, 0.45, 0));
  }
  g.add(head);

  let phase = 0, tt = Math.random() * 6;
  /** pose: undefined (camina/salta), 'sit' (sentada en banca), 'swing' (columpio), 'climb' (escalera). */
  function animate(dt, speed01, jumping, pose) {
    tt += dt;
    if (speed01 > 0.05 && !jumping) phase += dt * 11 * speed01;
    const s = (speed01 > 0.05 && !jumping) ? Math.sin(phase) * 0.9 * Math.min(1, speed01) : 0;
    const k = Math.min(1, dt * 14);
    let lL = s, lR = -s, aL = jumping ? -2.6 : -s, aR = jumping ? -2.6 : s;
    if (pose === 'sit') { const c = Math.sin(tt * 2.2) * 0.12; lL = -1.5 + c; lR = -1.5 - c; aL = aR = -0.5; }
    else if (pose === 'swing') { const c = Math.sin(tt * 4) * 0.2; lL = -0.9 + c; lR = -0.9 + c; aL = aR = -1.25; }
    else if (pose === 'climb') { const c = Math.sin(tt * 9); lL = c * 0.7; lR = -c * 0.7; aL = -2.4 + c * 0.4; aR = -2.4 - c * 0.4; }
    else if (speed01 <= 0.05 && !jumping) { const b = Math.sin(tt * 1.8) * 0.035; aL += b; aR -= b; }   // respira un poquito quieta
    legL.rotation.x += (lL - legL.rotation.x) * k;
    legR.rotation.x += (lR - legR.rotation.x) * k;
    armL.rotation.x += (aL - armL.rotation.x) * k;
    armR.rotation.x += (aR - armR.rotation.x) * k;
    head.position.y = 1.62 + ((speed01 <= 0.05 && !jumping) ? Math.sin(tt * 1.8) * 0.012 : 0);
  }
  return { group: root, animate, head };
}
