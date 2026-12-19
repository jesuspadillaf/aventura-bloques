// Motor de aprendizaje: habilidades por nivel, dificultad adaptativa (3 grados) y registro de aciertos.
import { GENERATORS } from './generators.js';
import { save } from '../save.js';

export const SKILLS = {
  contar:     { level: 'A', icon: '🔢', name: { es: 'Contar', en: 'Counting' } },
  letras:     { level: 'A', icon: '🔤', name: { es: 'Letras y sonidos', en: 'Letters & sounds' } },
  palabras:   { level: 'A', icon: '🧩', name: { es: 'Formar palabras', en: 'Build words' } },
  lectura:    { level: 'A', icon: '📖', name: { es: 'Leer frases', en: 'Read sentences' } },
  sumresta:   { level: 'A', icon: '➕', name: { es: 'Sumas y restas', en: 'Add & subtract' } },
  comparar:   { level: 'A', icon: '⚖️', name: { es: 'Mayor y menor', en: 'Bigger & smaller' } },
  figuras:    { level: 'A', icon: '🔷', name: { es: 'Figuras', en: 'Shapes' } },
  multdiv:    { level: 'B', icon: '✖️', name: { es: 'Multiplicar y dividir', en: 'Multiply & divide' } },
  fraccion:   { level: 'B', icon: '🍰', name: { es: 'Fracciones', en: 'Fractions' } },
  dinero:     { level: 'B', icon: '💵', name: { es: 'Dinero y descuentos', en: 'Money & discounts' } },
  problemas:  { level: 'B', icon: '🧠', name: { es: 'Problemas de dos pasos', en: 'Two-step problems' } },
  vocabulario:{ level: 'B', icon: '📚', name: { es: 'Vocabulario y ortografía', en: 'Vocabulary & spelling' } },
  adivinanzas:{ level: 'B', icon: '🕵️', name: { es: 'Adivinanzas', en: 'Riddles' } },
};

export const skillsFor = (level) => Object.keys(SKILLS).filter((k) => SKILLS[k].level === level);

export const MAX_GRADE = 3, UP_AFTER = 3, DOWN_AFTER = 2;

export function skillState(profile, id) {
  if (!profile.skills[id]) profile.skills[id] = { grade: 1, okStreak: 0, badStreak: 0, n: 0, ok1: 0, attempts: 0, right: 0 };
  return profile.skills[id];
}

/** Cada intento cuenta: 3 correctos seguidos suben un grado; 2 errores seguidos bajan uno. */
export function recordAttempt(profile, id, correct) {
  const s = skillState(profile, id);
  s.attempts++;
  if (correct) {
    s.right++; s.badStreak = 0; s.okStreak++;
    if (s.okStreak >= UP_AFTER) { if (s.grade < MAX_GRADE) s.grade++; s.okStreak = 0; }
  } else {
    s.okStreak = 0; s.badStreak++;
    if (s.badStreak >= DOWN_AFTER) { if (s.grade > 1) s.grade--; s.badStreak = 0; }
  }
  save();
}

/** Al terminar un reto: ¿lo logró al primer intento? (para el panel de papá) */
export function recordResult(profile, id, firstTry) {
  const s = skillState(profile, id);
  s.n++; if (firstTry) s.ok1++;
  save();
}

export const accuracy = (s) => (s && s.n ? s.ok1 / s.n : null);

/** Elige una habilidad del nivel del perfil, con más peso en las que más le cuestan. */
export function pickSkill(profile, last = null) {
  const ids = skillsFor(profile.level).filter((k) => k !== last);
  const w = ids.map((k) => { const a = accuracy(profile.skills[k]); return a === null ? 1.5 : 1 + (1 - a) * 2; });
  let r = Math.random() * w.reduce((x, y) => x + y, 0);
  for (let i = 0; i < ids.length; i++) { r -= w[i]; if (r <= 0) return ids[i]; }
  return ids[0];
}

/** Crea un reto de esa habilidad, al grado actual del perfil y en su idioma. */
export function makeChallenge(profile, id) {
  const mode = profile.lang;                                   // 'es' | 'en' | 'bi'
  const lang = mode === 'bi' ? (Math.random() < 0.5 ? 'es' : 'en') : mode;
  const s = skillState(profile, id);
  const ch = GENERATORS[id](s.grade, { mode, lang });
  return Object.assign(ch, { skill: id, grade: s.grade, lang, mode });
}
