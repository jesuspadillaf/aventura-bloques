// Guardado local (solo en este dispositivo, localStorage). Nada sale a internet.
// Versión 3: cualquier cantidad de jugadores; cada uno tiene su nombre, nivel, idioma y progreso.
const KEY = 'jf-save-v1';
export const MAX_PLAYERS = 10;

function newProfile(id, level, name = '') {
  return { id, name, level, lang: 'es', coins: 0, stars: 0, look: {}, skills: {}, stickers: [], owned: [], decor: [], dogItem: 'none',
    mis: { done: {}, started: {}, prog: {} }, mis2: { done: {}, started: {}, prog: {} }, mis3: { done: {}, started: {}, prog: {} }, mis4: { done: {}, started: {}, prog: {} }, mis5: { done: {}, started: {}, prog: {} }, worlds: {}, museo: [], zonesSeen: [], bought: 0, firstTries: 0 };
}
function defaults() {
  return {
    version: 3,
    settings: {
      title: 'Aventura en Bloques',
      names: { nonna: 'Nonna', guarda: 'Guardaparque', sister: 'Hermana', mom: 'Mamá', dad: 'Papá', dog: 'Perrito', abuela: 'Abuela', abuelo: 'Abuelo', tia: 'Tía', tia2: 'Tía menor' },
      setupDone: false,
    },
    active: 0,
    profiles: [newProfile('p1', 'A', 'Jugadora 1'), newProfile('p2', 'B', 'Jugadora 2')],
  };
}

let data = null;

export function load() {
  if (data) return data;
  const d = defaults();
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (raw) {
      const oldNames = (raw.settings || {}).names || {};
      Object.assign(d.settings, raw.settings || {});
      d.settings.names = defaults().settings.names; // los personajes ya no se renombran (oldNames solo migra jugadores)
      if (Array.isArray(raw.profiles) && raw.profiles.length) {
        d.profiles = raw.profiles.slice(0, MAX_PLAYERS).map((p, i) => {
          const id = p.id || ('p' + (i + 1));
          const q = Object.assign(newProfile(id, p.level === 'B' ? 'B' : 'A', ''), p);
          q.id = id;
          q.coins = Math.ceil(Number(q.coins) || 0); // monederos que quedaron con decimales
          // migra los nombres de la versión 2 (estaban en settings.names.p1 / p2)
          q.name = String(p.name || oldNames[id] || ('Jugador ' + (i + 1)));
          q.mis = Object.assign({ done: {}, started: {}, prog: {} }, p.mis || {});
          q.mis2 = Object.assign({ done: {}, started: {}, prog: {} }, p.mis2 || {});
          q.mis3 = Object.assign({ done: {}, started: {}, prog: {} }, p.mis3 || {});
          q.mis4 = Object.assign({ done: {}, started: {}, prog: {} }, p.mis4 || {});
          q.mis5 = Object.assign({ done: {}, started: {}, prog: {} }, p.mis5 || {});
          q.worlds = Object.assign({}, p.worlds || {});
          q.museo = Array.isArray(p.museo) ? p.museo : [];
          return q;
        });
      }
      d.active = Math.min(Math.max(0, raw.active | 0), d.profiles.length - 1);
    }
  } catch (e) { /* guardado dañado: se empieza de cero */ }
  d.version = 3;
  data = d;
  return data;
}

export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(load())); } catch (e) { /* sin espacio o modo privado */ }
}

export function profile(i) { return load().profiles[i]; }
export function activeProfile() { const d = load(); return d.profiles[d.active]; }
export function profileName(i) { const p = load().profiles[i]; return (p && p.name) || ('Jugador ' + (i + 1)); }

/** Agrega un jugador nuevo y devuelve su posición (o -1 si ya no caben más). */
export function addPlayer(name, level = 'A', lang = 'es') {
  const d = load(); if (d.profiles.length >= MAX_PLAYERS) return -1;
  let n = d.profiles.length + 1, id = 'p' + n;
  while (d.profiles.some((p) => p.id === id)) id = 'p' + (++n);
  const p = newProfile(id, level, String(name || '').trim().slice(0, 20) || ('Jugador ' + (d.profiles.length + 1)));
  p.lang = lang;
  d.profiles.push(p); save();
  return d.profiles.length - 1;
}
/** Quita un jugador y todo su avance. Siempre queda al menos uno. */
export function removePlayer(i) {
  const d = load(); if (d.profiles.length <= 1 || !d.profiles[i]) return false;
  d.profiles.splice(i, 1);
  if (d.active > i) d.active--;
  else if (d.active === i) d.active = 0;
  d.active = Math.min(d.active, d.profiles.length - 1); save();
  return true;
}

/** Borra el avance de UN jugador (misiones, monedas, ropa comprada, aciertos). Conserva nombre, nivel e idioma. */
export function resetProfile(i) {
  const d = load(), old = d.profiles[i];
  const p = newProfile(old.id, old.level, old.name); p.lang = old.lang; if (old.clave) p.clave = old.clave;
  d.profiles[i] = p; save();
}
export function resetAll() { data = defaults(); save(); }

/** Color fijo de cada jugador, para notar de un vistazo quién está jugando. */
export const playerColor = (i) => ['#a855f7', '#0fa968', '#ff7a00', '#2d9cff', '#e63975', '#d63b3b'][i % 6];

/** Avance de un mundo "de ficha" (Caracas, Madrid…) para un jugador. */
export function worldState(p, id) { p.worlds = p.worlds || {}; return (p.worlds[id] = Object.assign({ done: {}, started: {}, prog: {} }, p.worlds[id])); }
