// El perrito: un schnauzer pequeño gris sal y pimienta, con barba y cejas pobladas, hecho de bloques.
// Sigue a la jugadora, mueve la cola al acariciarlo y olfatea pistas escondidas.
import * as THREE from '../../lib/three.module.js';
import { block } from './voxel.js';
import { GAME } from '../config.js';
import { collideCircle } from '../physics.js';

const NOSE = 0x1a1a1a;

/** coat: 'schnauzer' (gris sal y pimienta) o 'blanca' (Lulu, la perrita blanca de Denver). */
export function buildDogModel(item = 'none', coat = 'schnauzer') {
  const [GREY, DARK, LIGHT, BEARD] = coat === 'blanca' ? [0xf6f6f8, 0xe3e5ea, 0xffffff, 0xffffff] : [0x8d939c, 0x4b4f58, 0xdfe3e8, 0xf1f3f5];
  const root = new THREE.Group();
  const g = new THREE.Group(); root.add(g);

  // cuerpo con manchas "sal y pimienta"
  g.add(block(0.5, 0.46, 0.95, GREY, 0, 0.5, 0));
  [[0.1, 0.27, 0.1, DARK, -0.1, 0.5], [0.12, 0.27, -0.18, LIGHT, 0.12, 0.5], [0.14, 0.27, 0.3, DARK, 0.1, 0.5], [-0.1, 0.27, -0.3, LIGHT, 0, 0.5]]
    .forEach(([a, , c, col, x]) => g.add(block(0.14, 0.04, 0.14, col, x + a * 0.2, 0.74, c, false)));
  g.add(block(0.52, 0.12, 0.3, DARK, 0, 0.74, 0.0, false));                       // "lomo" más oscuro

  // patas (gris claro, estilo schnauzer)
  const legs = [];
  [[-0.17, 0.35], [0.17, 0.35], [-0.17, -0.35], [0.17, -0.35]].forEach(([x, z]) => {
    const l = new THREE.Group(); l.position.set(x, 0.32, z);
    l.add(block(0.16, 0.32, 0.16, LIGHT, 0, -0.16, 0)); l.add(block(0.18, 0.06, 0.2, DARK, 0, -0.3, 0.02));
    g.add(l); legs.push(l);
  });

  // cola corta y erguida
  const tail = new THREE.Group(); tail.position.set(0, 0.68, -0.5);
  const tb = block(0.1, 0.3, 0.1, DARK, 0, 0.15, 0); tb.rotation.x = -0.35; tail.add(tb);
  g.add(tail);

  // cabeza
  const head = new THREE.Group(); head.position.set(0, 0.8, 0.5);
  head.add(block(0.4, 0.38, 0.38, GREY, 0, 0, 0));
  head.add(block(0.26, 0.2, 0.3, LIGHT, 0, -0.06, 0.3));                         // hocico
  head.add(block(0.14, 0.1, 0.08, NOSE, 0, 0.02, 0.46, false));                  // nariz
  head.add(block(0.32, 0.26, 0.24, BEARD, 0, -0.2, 0.28));                       // barba
  head.add(block(0.2, 0.12, 0.16, BEARD, 0, -0.34, 0.26));
  head.add(block(0.09, 0.09, 0.05, 0x111111, -0.1, 0.08, 0.2, false)); head.add(block(0.09, 0.09, 0.05, 0x111111, 0.1, 0.08, 0.2, false)); // ojos
  head.add(block(0.18, 0.09, 0.14, LIGHT, -0.1, 0.19, 0.2)); head.add(block(0.18, 0.09, 0.14, LIGHT, 0.1, 0.19, 0.2));                     // cejas pobladas
  head.add(block(0.1, 0.18, 0.12, DARK, -0.24, 0.12, 0.0)); head.add(block(0.1, 0.18, 0.12, DARK, 0.24, 0.12, 0.0));                       // orejas
  g.add(head);

  // accesorios del perro (tienda, etapa 4)
  if (item === 'collar') g.add(block(0.44, 0.1, 0.1, 0xff3b3b, 0, 0.7, 0.32));
  if (item === 'panuelo') { g.add(block(0.44, 0.1, 0.1, 0xffd23f, 0, 0.7, 0.32)); g.add(block(0.2, 0.2, 0.06, 0xffd23f, 0, 0.58, 0.38)); }
  if (item === 'sombrero') { head.add(block(0.6, 0.05, 0.6, 0xffd23f, 0, 0.24, 0)); head.add(block(0.3, 0.16, 0.3, 0xff3b3b, 0, 0.34, 0)); }

  let phase = 0;
  function animate(dt, speed01, wag, sniff) {
    if (speed01 > 0.05) phase += dt * 14 * Math.min(1, speed01 + 0.3);
    const s = speed01 > 0.05 ? Math.sin(phase) * 0.8 : 0, k = Math.min(1, dt * 14);
    legs[0].rotation.x += (s - legs[0].rotation.x) * k; legs[3].rotation.x += (s - legs[3].rotation.x) * k;
    legs[1].rotation.x += (-s - legs[1].rotation.x) * k; legs[2].rotation.x += (-s - legs[2].rotation.x) * k;
    tail.rotation.z = Math.sin(performance.now() / (wag ? 45 : 160)) * (wag ? 0.9 : 0.12);
    const hx = sniff ? 0.55 : 0; head.rotation.x += (hx - head.rotation.x) * Math.min(1, dt * 8);
    g.position.y = speed01 > 0.2 ? Math.abs(Math.sin(phase)) * 0.05 : 0;
  }
  return { group: root, animate };
}

export class Dog {
  constructor(scene, world, item = 'none', coat = 'schnauzer') {
    this.scene = scene; this.world = world; this.coat = coat;
    const m = buildDogModel(item, coat); this.model = m.group; this.anim = m.animate; scene.add(this.model);
    this.pos = new THREE.Vector3(); this.facing = 0; this.speed01 = 0;
    this.follow = true; this.wagT = 0; this.sniffTarget = null; this.hearts = [];
    this.item = item;
  }
  place(x, z) { this.pos.set(x, 0, z); this.model.position.copy(this.pos); }

  setItem(item) {
    if (item === this.item) return;
    this.scene.remove(this.model);
    const m = buildDogModel(item, this.coat); this.model = m.group; this.anim = m.animate; this.item = item; this.scene.add(this.model);
  }

  /** Acariciar: mueve la cola y salen corazones. */
  pet() {
    this.wagT = 2.2;
    for (let i = 0; i < 4; i++) {
      const h = block(0.18, 0.18, 0.18, 0xff4fa3, this.pos.x + (Math.random() - 0.5) * 0.7, 1.4, this.pos.z + (Math.random() - 0.5) * 0.7, false);
      h.userData = { t: 0, vy: 1.2 + Math.random() * 0.6 }; this.scene.add(h); this.hearts.push(h);
    }
  }

  update(dt, player, hidden) {
    const dx = player.pos.x - this.pos.x, dz = player.pos.z - this.pos.z, dist = Math.hypot(dx, dz);
    let speed = 0;
    if (this.follow) {
      if (dist > 30) { this.pos.set(player.pos.x - Math.sin(player.facing) * 2, 0, player.pos.z - Math.cos(player.facing) * 2); }
      else if (dist > 2.6) {
        speed = Math.min(GAME.walkSpeed * 1.15, (dist - 2.2) * 3.5 + 2);
        this.pos.x += dx / dist * speed * dt; this.pos.z += dz / dist * speed * dt;
        const t = Math.atan2(dx, dz); let d = t - this.facing; d = Math.atan2(Math.sin(d), Math.cos(d)); this.facing += d * Math.min(1, dt * 10);
      }
    }
    collideCircle(this.pos, 0.35, this.world.colliders, 0.6);
    // en puentes el perro también sube
    this.pos.y += ((this.world.heightAt(this.pos.x, this.pos.z)) - this.pos.y) * Math.min(1, dt * 14);

    // olfatear: pista escondida a menos de 10 -> baja la cabeza y señala
    this.sniffTarget = null; let best = 10;
    for (const h of hidden || []) {
      if (h.found) continue;
      const d = Math.hypot(h.x - this.pos.x, h.z - this.pos.z);
      if (d < best) { best = d; this.sniffTarget = h; }
    }
    this.speed01 += ((speed > 0.1 ? Math.min(1, speed / GAME.walkSpeed) : 0) - this.speed01) * Math.min(1, dt * 10);
    this.wagT = Math.max(0, this.wagT - dt);
    this.anim(dt, this.speed01, this.wagT > 0 || dist < 4.5, !!this.sniffTarget);
    this.model.position.copy(this.pos); this.model.rotation.y = this.facing;

    for (let i = this.hearts.length - 1; i >= 0; i--) {
      const h = this.hearts[i]; h.userData.t += dt; h.position.y += h.userData.vy * dt; h.scale.setScalar(Math.max(0.01, 0.18 * (1 - h.userData.t / 1.1)) / 0.18 * 0.18);
      if (h.userData.t > 1.1) { this.scene.remove(h); this.hearts.splice(i, 1); }
    }
  }
}
