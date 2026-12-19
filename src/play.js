// Pone un reto en pantalla, registra aciertos y paga monedas. Los errores nunca quitan nada.
import { makeChallenge, pickSkill, recordAttempt, recordResult } from './learning/engine.js';
import { runChallenge } from './learning/challenges.js';
import { save } from './save.js';
import { showMsg } from './ui.js';

let onReward = () => {};
export function setRewardHook(fn) { onReward = fn; }

export function addCoins(p, n) { p.coins = (p.coins || 0) + n; save(); onReward(); }
export function addStar(p, n = 1) { p.stars = (p.stars || 0) + n; save(); onReward(); }

async function finish(p, skill, ch, extra = {}) {
  const res = await runChallenge(ch, Object.assign({ autoRead: p.level === 'A', onAttempt: (ok) => recordAttempt(p, skill, ok) }, extra));
  recordResult(p, skill, res.firstTry);
  addCoins(p, res.firstTry ? 2 : 1);
  if (res.firstTry) { p.firstTries = (p.firstTries || 0) + 1; save(); if (p.firstTries % 5 === 0) addStar(p); if (p.firstTries >= 10) giveSticker(p, 'estudiosa'); }
  showMsg(res.firstTry ? '+2 🪙 ¡Al primer intento!' : '+1 🪙 ¡Bien hecho!', 1800);
  return res;
}
/** Reto de una habilidad concreta (o al azar del nivel si skill es null). */
export function playSkill(p, skill = null, last = null) {
  const id = skill || pickSkill(p, last);
  return finish(p, id, makeChallenge(p, id)).then((r) => Object.assign(r, { skill: id }));
}
/** Reto armado a mano (tienda, misiones). Se registra bajo `skill`. */
export function playCustom(p, skill, obj) {
  const mode = p.lang, lang = mode === 'bi' ? (obj.lang || 'es') : mode;
  return finish(p, skill, Object.assign({ skill, grade: 1, lang, mode }, obj));
}

// ---- Calcomanías
import { STICKERS } from './content/stickers.js';
import { sfx } from './audio.js';
export function giveSticker(p, id) {
  if (p.stickers.includes(id)) return false;
  p.stickers.push(id); save();
  const s = STICKERS.find((x) => x.id === id);
  if (s) { sfx.fanfare(); showMsg(`${s.icon} ¡Calcomanía nueva: ${s.name}!`, 3200); }
  return true;
}
