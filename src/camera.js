// Cámara en tercera persona que no atraviesa edificios.
import * as THREE from '../lib/three.module.js';
import { GAME } from './config.js';

// tres alturas para el botón 👀
const VISTAS = [
  { nombre: '👀 Vista normal', pitch: GAME.camPitch, dist: GAME.camDistance },
  { nombre: '🔼 Vista alta', pitch: 0.75, dist: 15 },
  { nombre: '🦅 Vista desde arriba', pitch: 1.35, dist: 26 },
];

export class FollowCamera {
  constructor(camera, colliders) {
    this.camera = camera;
    this.colliders = colliders;
    this.yaw = 0;               // 0 = la cámara está detrás (+Z) mirando hacia -Z
    this.pitch = GAME.camPitch;
    this.dist = GAME.camDistance;
    this.cur = this.dist;
    this.target = new THREE.Vector3();
    this.vista = 0; this.meta = null;
  }

  /** Pasa a la siguiente altura y devuelve su nombre. */
  nextView() {
    this.vista = (this.vista + 1) % VISTAS.length;
    const v = VISTAS[this.vista];
    this.dist = v.dist; this.meta = v.pitch;
    return v.nombre;
  }

  insideSolid(x, y, z) {
    for (const c of this.colliders) {
      if (y < (c.ch ?? c.h) + 0.3 && x > c.minX - 0.3 && x < c.maxX + 0.3 && z > c.minZ - 0.3 && z < c.maxZ + 0.3) return true;
    }
    return false;
  }

  update(dt, focus, input) {
    this.yaw -= input.lookDX * 0.006 + input.keyLook * dt * 2;
    this.pitch = Math.min(1.4, Math.max(0.05, this.pitch + input.lookDY * 0.005));
    if (Math.abs(input.lookDY) > 2) this.meta = null; // si arrastra con el dedo, manda el dedo
    if (this.meta !== null) { this.pitch += (this.meta - this.pitch) * Math.min(1, dt * 5); if (Math.abs(this.meta - this.pitch) < 0.005) this.meta = null; }
    input.lookDX = 0; input.lookDY = 0;

    this.target.set(focus.x, focus.y + 1.5, focus.z);
    const dir = new THREE.Vector3(
      Math.sin(this.yaw) * Math.cos(this.pitch),
      Math.sin(this.pitch),
      Math.cos(this.yaw) * Math.cos(this.pitch));

    // Acortar la distancia si hay un muro entre la jugadora y la cámara.
    let allowed = this.dist;
    for (let d = 1.2; d <= this.dist; d += 0.6) {
      const p = this.target.clone().addScaledVector(dir, d);
      if (this.pitch < 0.9 && p.y < 8 && this.insideSolid(p.x, p.y, p.z)) { allowed = Math.max(1.6, d - 0.8); break; }
    }
    this.cur += (allowed - this.cur) * Math.min(1, dt * (allowed < this.cur ? 18 : 4));

    this.camera.position.copy(this.target).addScaledVector(dir, this.cur);
    this.camera.position.y = Math.max(0.6, this.camera.position.y);
    this.camera.lookAt(this.target);
  }
}
