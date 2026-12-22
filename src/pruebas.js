// Pantalla de prueba: un reto de cada tipo, en los dos niveles e idiomas, con estadísticas por habilidad.
import { load, save, profile, profileName } from './save.js';
import { SKILLS, skillsFor, skillState, accuracy, makeChallenge, pickSkill, recordAttempt, recordResult } from './learning/engine.js';
import { runChallenge } from './learning/challenges.js';
import { unlockAudio } from './audio.js';

unlockAudio();
let pi = 0, lastSkill = null;
const $ = (id) => document.getElementById(id);

function seg(el, items, current, onPick) {
  el.innerHTML = '';
  items.forEach(([val, label]) => {
    const b = document.createElement('button'); b.textContent = label; if (val === current) b.className = 'on';
    b.onclick = () => { onPick(val); render(); };
    el.appendChild(b);
  });
}

function render() {
  load();
  const p = profile(pi);
  seg($('segP'), [[0, profileName(0)], [1, profileName(1)]], pi, (v) => { pi = v; });
  seg($('segL'), [['A', 'A · 0 a 7 años'], ['B', 'B · 8 años o más']], p.level, (v) => { p.level = v; save(); });
  seg($('segI'), [['es', 'Español'], ['en', 'English'], ['bi', 'Bilingüe']], p.lang, (v) => { p.lang = v; save(); });

  const box = $('skills'); box.innerHTML = '';
  skillsFor(p.level).forEach((id) => {
    const S = SKILLS[id], st = skillState(p, id), acc = accuracy(st);
    const d = document.createElement('div'); d.className = 'sk';
    d.innerHTML = `<h3>${S.icon} ${S.name.es}</h3>
      <div class="st">Grado <b>${st.grade}</b> de 3 · racha ✅${st.okStreak} ❌${st.badStreak}<br>Retos: ${st.n} · al 1.er intento: ${acc === null ? '—' : Math.round(acc * 100) + '%'}</div>
      <button>Jugar un reto</button>`;
    d.querySelector('button').onclick = () => play(id);
    box.appendChild(d);
  });
}

async function play(id) {
  const p = profile(pi);
  lastSkill = id;
  const ch = makeChallenge(p, id);
  const res = await runChallenge(ch, {
    autoRead: p.level === 'A',
    onAttempt: (ok) => recordAttempt(p, id, ok),
    onClose: () => render(),      // ✖ cierra sin terminar: la promesa queda sin resolver a propósito
  });
  recordResult(p, id, res.firstTry);
  render();
}

$('rand').onclick = () => play(pickSkill(profile(pi), lastSkill));
$('reset').onclick = () => { if (confirm('¿Borrar los aciertos de esta jugadora?')) { profile(pi).skills = {}; save(); render(); } };
render();
window.__lab = { play, profile: () => profile(pi) };
