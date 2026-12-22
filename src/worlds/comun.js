// Piezas compartidas por los mundos propios: montar (bici, canguro…), recorridos automáticos (teleférico, ascensor),
// objetos que se recogen y moldes de misión. Cada ficha las combina a su manera.
import * as THREE from '../../lib/three.module.js';
import { block } from '../characters/voxel.js';

const adder = (g) => (w, h, d, c, x, y, z) => g.add(block(w, h, d, c, x, y, z, false));
const near = (a, b, r) => Math.hypot(a.x - b[0], a.z - b[1]) < r;

/** Ladera en escalones bajos que se suben caminando. */
export const hill = (cx, cz, R, H) => (x, z) => {
  const i = Math.floor((R - Math.max(Math.abs(x - cx), Math.abs(z - cz))) / 1.2);
  return Math.max(0, Math.min(H, i * 0.5));
};
export function hillBoxes(k, cx, cz, R, H, c1, c2) {
  for (let i = 1; i <= H * 2; i++) { const w = 2 * (R - i * 1.2); k.box(w, 0.5, w, i % 2 ? c1 : c2, cx, i * 0.5 - 0.25, cz); }
}

/** Ficha completa: paisaje propio + los monumentos del país colocados donde diga `at`. */
export function propio(base, o) {
  const zones = base.places.map((p, i) => { const [x, z] = o.at[i]; return { id: `${base.id}_${'abcde'[i]}`, name: p.name, icon: p.icon, color: p.color, rect: [x - 11, z - 10, x + 11, z + 10] }; })
    .concat([{ id: `${base.id}_plaza`, name: base.name, icon: base.icon, color: '#ff4fa3', rect: [o.spawn.x - 9, o.spawn.z - 8, o.spawn.x + 9, o.spawn.z + 8] }]);
  return Object.assign({}, base, o, {
    own: true, zones, spots: {},
    build(k) {
      k.reserve(o.spawn.x - 12, o.spawn.z - 10, o.spawn.x + 12, o.spawn.z + 18); // sin árboles tapando la entrada
      if (o.terrain) o.terrain(k);
      base.places.forEach((p, i) => {
        const [x, z, bx, bz, ry = 0, skip] = o.at[i];
        if (!skip) p.build(k, x, z);
        k.board(p.name, p.sub, bx, bz, ry);
      });
      if (o.extra) o.extra(k);
    },
    objects: (api) => scenery(api, o),
  });
}

function scenery(api, o) {
  const { scene, player, ground } = api;
  const group = () => { const g = new THREE.Group(); scene.add(g); return g; };
  let riding = false, parked, prNow = null, nNow = 0;

  // ---- montura
  const M = o.mount; let mg = null;
  const park = () => { mg.position.set(parked[0], ground(parked[0], parked[1]) + (M.floatY || 0), parked[1]); };
  if (M) { mg = group(); M.model(adder(mg)); parked = M.home.slice(); park(); mg.rotation.y = M.ry || 0; }
  function mount() {
    riding = true; player.speedMul = M.speed; player.lift = M.lift; player.jumpMul = M.jump || 1; player.pose = M.stand ? undefined : 'sit';
    if (M.bounds) player.pos.set(parked[0], 0, parked[1]);
    api.sfx.fanfare(); api.showMsg(M.msg, 2600);
  }
  function dismount() {
    if (!riding) return;
    riding = false; player.speedMul = 1; player.lift = 0; player.jumpMul = 1; player.pose = undefined;
    if (M.bounds) { parked = M.home.slice(); player.pos.set(M.exit[0], 0, M.exit[1]); }
    else parked = [player.pos.x + Math.cos(player.facing) * 1.6, player.pos.z - Math.sin(player.facing) * 1.6];
    park();
  }

  // ---- recorrido automático (teleférico, ascensor)
  const R = o.ride; let cab = null, at = 0, auto = false;
  const rideHome = () => { cab.position.set(R.path[0][0], R.path[0][1], R.path[0][2]); };
  if (R) { cab = group(); R.cabin(adder(cab)); rideHome(); }
  function startRide() { auto = true; at = 0; api.sfx.fanfare(); api.showMsg(R.msg, 3000); }
  function drive(dt) {
    at = Math.min(1, at + dt / R.secs);
    const seg = at * (R.path.length - 1), i = Math.min(R.path.length - 2, Math.floor(seg)), u = seg - i;
    const a = R.path[i], b = R.path[i + 1];
    player.pos.set(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u);
    player.vy = 0; player.model.position.copy(player.pos); player.anim(dt, 0, false);
    cab.position.copy(player.pos);
    if (at >= 1) {
      auto = false; rideHome(); player.pos.set(R.exit[0], ground(R.exit[0], R.exit[1]), R.exit[1]); player.model.position.copy(player.pos);
      if (nNow === R.mission && prNow) { prNow.ok = true; api.save(); }
    }
  }

  // ---- cosas que se recogen en cada misión
  const things = o.missions.map((m) => (m.drop ? m.points.map(([x, z]) => {
    const g = group(); g.position.set(x, ground(x, z), z); m.drop(adder(g)); g.visible = false; return g;
  }) : null));
  const showThings = (n, pr) => things.forEach((list, i) => list && list.forEach((g, k) => {
    g.visible = i === n - 1 && !!pr && !(pr.got || []).includes(k);
  }));

  // ---- acompañantes que van detrás (guacamayas…)
  const F = o.follow; let flock = [];
  if (F) flock = F.homes.map(([x, z]) => { const g = group(); F.model(adder(g)); g.position.set(x, F.y, z); return g; });
  const followers = () => {
    if (!F) return 0;
    const n = F.mission; if (nNow > n || nNow === 0) return flock.length;
    return nNow === n && prNow ? (prNow.got || []).length : 0;
  };

  return {
    get auto() { return auto; },
    get riding() { return riding; },
    drive,
    refresh(n, pr) {
      nNow = n; prNow = pr;
      if (M) { dismount(); parked = M.home.slice(); park(); }
      if (R) { auto = false; rideHome(); }
      showThings(n, pr);
    },
    items() {
      const L = [];
      if (M) {
        if (riding) L.push({ id: 'bajar', x: player.pos.x, z: player.pos.z + 2.4, r: 99, label: M.off, run: dismount });
        else L.push({ id: 'montar', x: mg.position.x, z: mg.position.z, r: M.r || 3.2, label: M.on, run: mount });
      }
      if (R && !riding) L.push({ id: 'viaje', x: R.at[0], z: R.at[1], r: 3, label: R.label, run: startRide });
      return L;
    },
    update(dt, t, n, pr) {
      nNow = n || api.current(); prNow = pr;
      if (M && riding) {
        if (M.bounds) {
          const [x0, z0, x1, z1] = M.bounds;
          player.pos.x = Math.max(x0, Math.min(x1, player.pos.x)); player.pos.z = Math.max(z0, Math.min(z1, player.pos.z)); player.pos.y = 0;
          player.model.position.x = player.pos.x; player.model.position.z = player.pos.z;
        }
        mg.position.set(player.pos.x, player.pos.y + (M.floatY || 0), player.pos.z); mg.rotation.y = player.facing;
        if (player.speed01 > 0.15 && M.bob) mg.position.y += Math.abs(Math.sin(t * 9)) * M.bob;
      }
      showThings(n, pr);
      const count = followers();
      flock.forEach((g, i) => {
        const home = F.homes[i], follow = i < count;
        const tx = follow ? player.pos.x + Math.cos(t * 1.3 + i * 1.57) * 2.6 : home[0], tz = follow ? player.pos.z + Math.sin(t * 1.3 + i * 1.57) * 2.6 : home[1];
        const ty = (follow ? player.pos.y + 3.4 : F.y) + Math.sin(t * 5 + i) * 0.3, k = Math.min(1, dt * 2.5);
        g.rotation.y = Math.atan2(tx - g.position.x, tz - g.position.z);
        g.position.x += (tx - g.position.x) * k; g.position.y += (ty - g.position.y) * k; g.position.z += (tz - g.position.z) * k;
      });
    },
    party(on) { if (on) dismount(); },
  };
}

// ---------- moldes de misión ----------

/** Ir a un sitio y jugar. `play(p)` devuelve true si se terminó. */
export const spot = (o) => Object.assign({
  targets: () => [o.at],
  items: (pr, api) => [{ id: 'jugar', x: o.at[0], z: o.at[1], label: o.label, run: async () => {
    let ok = false; await api.lock(async () => { ok = await o.play(api.p); });
    if (ok) { pr.ok = true; api.save(); }
  } }],
  ready: (pr) => !!pr.ok,
}, o);

/** Recoger cosas pasando por encima (con `needMount`, solo montada). */
export function gather(o) {
  let warned = 0;
  const left = (pr) => o.points.filter((q, i) => !(pr.got || []).includes(i));
  return Object.assign({
    line: (pr) => `${o.icon} ${o.what}: ${(pr.got || []).length} de ${o.points.length}`,
    targets: left,
    watch(pr, api) {
      o.points.forEach((q, i) => {
        if ((pr.got || []).includes(i) || !near(api.player.pos, q, o.radius || 2.8)) return;
        if (o.needMount && !api.player.lift) { if (Date.now() - warned > 4000) { warned = Date.now(); api.showMsg(o.needMount, 2800); } return; }
        pr.got = (pr.got || []).concat(i); api.save(); api.sfx.ding(); api.showMsg(`${o.icon} ¡${pr.got.length} de ${o.points.length}!`, 1800); api.changed();
      });
    },
    ready: (pr) => (pr.got || []).length >= o.points.length,
  }, o);
}

/** Terminar al llegar a lo alto de una subida. */
export const climb = (o) => Object.assign({
  targets: () => [o.at], watch: (pr, api) => { if (near(api.player.pos, o.at, 4.5) && api.player.pos.y >= o.height - 0.6) pr.ok = true; }, ready: (pr) => !!pr.ok,
}, o);

/** Terminar al completar el viaje automático. */
export const trip = (o) => Object.assign({ targets: () => [o.at], ready: (pr) => !!pr.ok }, o);

/** Misión 6: la fiesta. */
export const fiesta = (o, at) => Object.assign({ targets: () => [at], ready: () => false }, o);
