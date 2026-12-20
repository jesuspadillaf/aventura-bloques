// Guardado local (solo en este dispositivo, localStorage). Nada sale a internet.
const KEY = 'jf-save-v1';

function newProfile(id, level) {
  return { id, level, lang: 'es', coins: 0, stars: 0, look: {}, skills: {}, stickers: [], owned: [], decor: [], dogItem: 'none',
    mis: { done: {}, started: {}, prog: {} }, mis2: { done: {}, started: {}, prog: {} }, museo: [], zonesSeen: [], bought: 0, firstTries: 0 };
}
function defaults() {
  return {
    version: 2,
    settings: {
      title: 'Aventura en Bloques',
      names: { p1: 'Jugadora 1', p2: 'Jugadora 2', sister: 'Hermana', mom: 'Mamá', dad: 'Papá', dog: 'Perrito', abuela: 'Abuela', abuelo: 'Abuelo', tia: 'Tía', tia2: 'Tía menor' },
      setupDone: false,
    },
    active: 0,
    profiles: [newProfile('p1', 'A'), newProfile('p2', 'B')],
  };
}

let data = null;

export function load() {
  if (data) return data;
  const d = defaults();
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (raw) {
      Object.assign(d.settings, raw.settings || {});
      d.settings.names = Object.assign(defaults().settings.names, (raw.settings || {}).names || {});
      d.active = raw.active === 1 ? 1 : 0;
      (raw.profiles || []).slice(0, 2).forEach((p, i) => {
        const base = newProfile(d.profiles[i].id, d.profiles[i].level);
        d.profiles[i] = Object.assign(base, p);
        d.profiles[i].mis = Object.assign({ done: {}, started: {}, prog: {} }, p.mis || {});
        d.profiles[i].mis2 = Object.assign({ done: {}, started: {}, prog: {} }, p.mis2 || {});
      });
    }
  } catch (e) { /* guardado dañado: se empieza de cero */ }
  data = d;
  return data;
}

export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(load())); } catch (e) { /* sin espacio o modo privado */ }
}

export function profile(i) { return load().profiles[i]; }
export function activeProfile() { const d = load(); return d.profiles[d.active]; }
export function profileName(i) { const d = load(); return d.settings.names[d.profiles[i].id] || ('Jugadora ' + (i + 1)); }

/** Borra el avance de UNA jugadora (misiones, monedas, ropa comprada, aciertos). Conserva nombres, nivel e idioma. */
export function resetProfile(i) {
  const d = load(), old = d.profiles[i];
  const p = newProfile(old.id, old.level); p.lang = old.lang;
  d.profiles[i] = p; save();
}
export function resetAll() { data = defaults(); save(); }
