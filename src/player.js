// Jugadora: movimiento relativo a la cámara, salto, suelo con puentes y colisiones con cajas.
import * as THREE from '../lib/three.module.js';
import { GAME } from './config.js';
import { buildPerson } from './characters/voxel.js';
import { collideCircle } from './physics.js';
import { sfx } from './audio.js';

export class Player {
  constructor(scene, world, look) {
    this.scene = scene; this.world = world;
    this.pos = new THREE.Vector3(0, 0, 6);
    this.vy = 0; this.onGround = true; this.facing = Math.PI; this.speed01 = 0; this.stepDist = 0;
    this.setLook(look);
  }

  /** Reconstruye el modelo con un nuevo aspecto (pelo, ropa, accesorio). */
  setLook(look) {
    if (this.model) this.scene.remove(this.model);
    const p = buildPerson(look || {});
    this.model = p.group; this.anim = p.animate;
    this.scene.add(this.model);
    this.model.position.copy(this.pos); this.model.rotation.y = this.facing;
  }

  update(dt, input, camYaw) {
    let ix = input.moveX + input.keyX, iy = input.moveY + input.keyY;
    let mag = Math.hypot(ix, iy);
    if (mag > 1) { ix /= mag; iy /= mag; mag = 1; }

    // Adelante en pantalla = alejarse de la cámara.
    const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw);
    const rx = Math.cos(camYaw), rz = -Math.sin(camYaw);
    const dx = rx * ix + fx * -iy, dz = rz * ix + fz * -iy;

    this.speed01 += (mag - this.speed01) * Math.min(1, dt * 12);
    const px0 = this.pos.x, pz0 = this.pos.z;
    const speed = GAME.walkSpeed * (this.speedMul || 1);   // en montura se va más rápido
    this.pos.x += dx * speed * dt;
    this.pos.z += dz * speed * dt;

    if (mag > 0.1) {
      const target = Math.atan2(dx, dz);
      let diff = target - this.facing; diff = Math.atan2(Math.sin(diff), Math.cos(diff));
      this.facing += diff * Math.min(1, dt * 14);
    }

    // Salto, gravedad y suelo (los puentes suben y bajan)
    let gy = this.world.heightAt(this.pos.x, this.pos.z);
    if (gy - this.pos.y > 0.7) { this.pos.x = px0; this.pos.z = pz0; gy = this.world.heightAt(px0, pz0); } // un escalón muy alto: hay que saltar
    if (input.jumpPressed && this.onGround) { this.vy = GAME.jumpSpeed * (this.jumpMul || 1); this.onGround = false; sfx.jump(); }
    if (this.onGround && this.vy <= 0 && this.pos.y - gy < 0.45) {
      this.pos.y = gy;                                   // pegada al suelo, también en cuestas
    } else {
      this.vy -= GAME.gravity * dt;
      this.pos.y += this.vy * dt;
      if (this.pos.y <= gy) { if (!this.onGround) sfx.land(); this.pos.y = gy; this.vy = 0; this.onGround = true; }
      else this.onGround = false;
    }
    if (this.onGround && mag > 0.15) {
      this.stepDist += GAME.walkSpeed * mag * dt;
      if (this.stepDist > 1.3) { this.stepDist = 0; sfx.step(); }
    }

    collideCircle(this.pos, GAME.playerRadius, this.world.colliders, this.pos.y);
    const L = GAME.worldHalf;
    this.pos.x = Math.max(-L, Math.min(L, this.pos.x));
    this.pos.z = Math.max(-L, Math.min(L, this.pos.z));

    this.model.position.copy(this.pos);
    this.model.position.y += this.lift || 0;
    this.model.rotation.y = this.facing;
    this.anim(dt, this.speed01, !this.onGround, this.pose);
  }
}
