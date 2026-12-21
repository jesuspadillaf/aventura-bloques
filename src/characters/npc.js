// Personajes del mundo (mamá, papá, hermana mayor): no jugables, dan misiones y conversan.
import * as THREE from '../../lib/three.module.js';
import { buildPerson } from './voxel.js';
import { COLORS } from '../config.js';

/** Letrero con nombre sobre la cabeza (sprite con texto dibujado en un canvas). */
export function makeLabel(text, color = '#ff4fa3') {
  const c = document.createElement('canvas'); c.width = 256; c.height = 80;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, fog: false });
  const sp = new THREE.Sprite(mat); sp.scale.set(1.7, 0.53, 1); sp.renderOrder = 10;
  sp.userData.set = (t, col = color) => {
    const x = c.getContext('2d'); x.clearRect(0, 0, 256, 80);
    x.fillStyle = col; x.beginPath(); x.roundRect(6, 8, 244, 64, 28); x.fill();
    x.lineWidth = 6; x.strokeStyle = '#fff'; x.stroke();
    x.fillStyle = '#fff'; x.font = 'bold 36px "Trebuchet MS", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    let s = t; while (x.measureText(s).width > 220 && s.length > 3) s = s.slice(0, -1);
    x.fillText(s, 128, 42); tex.needsUpdate = true;
  };
  sp.userData.set(text, color);
  return sp;
}

export const NPC_LOOKS = {
  abuela: { hair: 0xe9e6f2, hairStyle: 'mono', shirt: 0xa855f7, bottom: 0xff4fa3, dress: true, skin: 0xf2b38a, accessory: 'gafas', height: 1.0, label: '#a855f7' },
  abuelo: { hair: 0xd5d5de, hairStyle: 'corto', shirt: 0x00a86b, bottom: 0x5a4636, skin: 0xe0a47a, accessory: 'gorra', accColor: 0x2d6bd6, height: 1.04, label: '#00a86b' },
  tia: { hair: 0x1c1410, hairStyle: 'largo', shirt: 0xff4fa3, bottom: 0x2d9cff, skin: 0xe8aa80, accessory: 'corona', height: 1.12, label: '#e91e8c' },
  nonna: { hair: 0xeceaf2, hairStyle: 'mono', shirt: 0x3a3a46, bottom: 0x2d2d3a, dress: true, skin: 0xe8b894, accessory: 'gafas', height: 0.98, label: '#8e44ad' },
  guarda: { hair: 0x2a1c14, hairStyle: 'corto', shirt: 0x2e8b57, bottom: 0x6b5a3a, skin: 0xc98b5e, accessory: 'sombrero', accColor: 0xd9b27c, height: 1.12, label: '#2e8b57' },
  tia2: { hair: 0xff3b2f, hairStyle: 'corto', shirt: 0x19d3e8, bottom: 0xffffff, skin: 0xf6c3a0, accessory: 'none', height: 1.06, label: '#ff3b2f' },
  mom: { hair: 0x3a2418, hairStyle: 'largo', shirt: 0xff7a3d, bottom: 0xa855f7, dress: true, skin: 0xf2b38a, accessory: 'corona', height: 1.1, label: '#a855f7' },
  dad: { hair: 0x2a1c14, hairStyle: 'corto', shirt: 0x2d9cff, bottom: 0x1f7a4a, beard: true, skin: 0xe0a47a, accessory: 'gorra', accColor: 0xff3b3b, height: 1.18, label: '#2d9cff' },
  sister: { hair: 0x5a3320, hairStyle: 'cola', shirt: 0xffd23f, bottom: 0xff4fa3, skin: 0xf2b38a, accessory: 'lazo', height: 1.05, label: '#00c853' },
};

export class Npc {
  constructor(scene, kind, name, x, z, facing = 0) {
    this.kind = kind;
    const look = NPC_LOOKS[kind];
    const p = buildPerson(look);
    this.model = p.group; this.anim = p.animate; this.head = p.head;
    this.pos = new THREE.Vector3(x, 0, z); this.facing = facing; this.t = Math.random() * 6;
    this.model.position.copy(this.pos); this.model.rotation.y = facing;
    scene.add(this.model);
    this.label = makeLabel(name, look.label); this.label.position.set(x, 2.9 * look.height / 1.0 * 0.9 + 0.3, z); scene.add(this.label);
    this.look = look;
  }
  setName(name) { this.label.userData.set(name, this.look.label); }
  /** Se queda quieto, "respira" y mira a la jugadora cuando está cerca. */
  update(dt, player) {
    this.t += dt;
    const dx = player.pos.x - this.pos.x, dz = player.pos.z - this.pos.z;
    if (Math.hypot(dx, dz) < 7) {
      const t = Math.atan2(dx, dz); let d = t - this.facing; d = Math.atan2(Math.sin(d), Math.cos(d)); this.facing += d * Math.min(1, dt * 6);
    }
    this.model.rotation.y = this.facing;
    this.model.position.y = (this.baseY || 0) + Math.sin(this.t * 2.2) * 0.02;
    this.anim(dt, 0, false);
  }
}

export const COLORS_USED = COLORS;
