// Pantalla de reto: una sola pantalla, se responde tocando, con bocina, ayuda al 1.er error y respuesta explicada al 2.º.
import { speakLines, stopSpeech } from '../speech.js';
import { sfx } from '../audio.js';

const CSS = `
.ch-overlay{position:fixed;inset:0;z-index:50;background:linear-gradient(180deg,#4fd8ff,#b6f5ff);display:flex;align-items:center;justify-content:center;
  padding:calc(10px + env(safe-area-inset-top,0px)) calc(14px + env(safe-area-inset-right,0px)) calc(10px + env(safe-area-inset-bottom,0px)) calc(14px + env(safe-area-inset-left,0px));
  font-family:"Trebuchet MS",system-ui,sans-serif;touch-action:manipulation}
.ch-card,.ch-body{touch-action:pan-y}
.ch-card{width:min(980px,100%);max-height:100%;background:#fff;border:5px solid #fff;border-radius:28px;box-shadow:0 8px 0 rgba(0,0,0,.2);display:flex;flex-direction:column;overflow:hidden}
.ch-top{display:flex;align-items:center;gap:12px;padding:10px 14px;background:#ff4fa3;color:#fff}
.ch-skill{font-weight:800;font-size:18px;white-space:nowrap}
.ch-prompt{flex:1;font-size:clamp(18px,3.2vw,28px);font-weight:800;line-height:1.15;text-align:center}
.ch-prompt .ln{display:block}.ch-prompt .ln+.ln{font-size:.8em;opacity:.92;font-weight:700}
.ch-prompt .flag{display:inline-block;font-size:.55em;background:#fff;color:#ff4fa3;border-radius:8px;padding:1px 6px;margin-right:6px;vertical-align:middle}
.ch-spk{width:68px;height:68px;border-radius:50%;border:4px solid #fff;background:#2d9cff;color:#fff;font-size:30px;box-shadow:0 5px 0 rgba(0,0,0,.25);flex:none}
.ch-spk.sm{width:52px;height:52px;font-size:15px;font-weight:800}
.ch-spk:active{transform:translateY(3px);box-shadow:0 2px 0 rgba(0,0,0,.25)}
.ch-body{padding:8px 14px;display:flex;flex-direction:column;gap:8px;min-height:0}
.ch-visual{min-height:130px;max-height:34vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;text-align:center;overflow:hidden;cursor:pointer}
.ch-badge{text-align:center;font-weight:800;color:#2d6bd6;font-size:18px;min-height:0}.ch-badge:empty{display:none}
.ch-note{min-height:30px;font-size:clamp(16px,2.6vw,22px);font-weight:800;text-align:center;color:#555}
.ch-note.help{color:#e07b00}.ch-note.ok{color:#00a84a}.ch-note.show{color:#2d6bd6}
.ch-opts{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;padding-bottom:6px}
.ch-opt{min-height:84px;border-radius:22px;border:4px solid #fff;color:#fff;font-size:clamp(26px,4.6vw,44px);font-weight:800;box-shadow:0 6px 0 rgba(0,0,0,.25);
  display:flex;align-items:center;justify-content:center;padding:6px;font-family:inherit}
.ch-opt:nth-child(4n+1){background:#ff4fa3}.ch-opt:nth-child(4n+2){background:#2d9cff}.ch-opt:nth-child(4n+3){background:#ffb300}.ch-opt:nth-child(4n+4){background:#00c853}
.ch-opt:active{transform:translateY(4px);box-shadow:0 2px 0 rgba(0,0,0,.25)}
.ch-opt.good{outline:6px solid #00ff6a;animation:pop .4s}.ch-opt.gone{opacity:.15;pointer-events:none}.ch-opt.nope{animation:shake .35s}
.ch-opt[disabled]{pointer-events:none}
.ch-foot{display:flex;justify-content:center;padding:4px 0 10px}
.ch-next{min-width:220px;min-height:68px;border-radius:34px;border:4px solid #fff;background:#00c853;color:#fff;font-size:28px;font-weight:800;box-shadow:0 6px 0 rgba(0,0,0,.25);font-family:inherit}
.ch-close{margin-left:auto;background:rgba(255,255,255,.25);border:3px solid #fff;color:#fff;border-radius:16px;font-size:20px;padding:6px 12px;font-weight:800;font-family:inherit}
@keyframes pop{0%{transform:scale(1)}50%{transform:scale(1.12)}100%{transform:scale(1)}}
@keyframes shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}
@keyframes fall{0%{transform:translateY(-40px) rotate(0);opacity:1}100%{transform:translateY(105vh) rotate(540deg);opacity:.9}}
.confetti{position:fixed;top:0;font-size:30px;pointer-events:none;animation:fall 1.5s ease-in forwards;z-index:60}
/* piezas visuales */
.emojis{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;font-size:clamp(34px,6vw,52px)}
.numd{display:inline-flex;flex-direction:column;align-items:center}.numd small{font-size:.4em;font-weight:800;color:#ff4fa3}
.chips{display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:center}
.chip{min-width:62px;padding:8px 10px;border-radius:16px;background:#ffe066;font-size:clamp(26px,4vw,38px);font-weight:800;color:#444}.chip.q{background:#ff9ecb;color:#fff}
.arrow{font-size:18px;font-weight:800;color:#e07b00}
.bigletter{font-size:clamp(60px,11vw,96px);font-weight:800;color:#ff4fa3;line-height:1}
.wordcard{display:flex;align-items:center;gap:14px;justify-content:center}.wordcard .big,.big{font-size:clamp(44px,8vw,70px)}
.word{font-size:clamp(34px,6vw,54px);font-weight:800;letter-spacing:4px;color:#2d6bd6}
.hl{color:#ff4fa3;background:#fff3a8;border-radius:6px;padding:0 4px}
.sentence{font-size:clamp(24px,4vw,38px);font-weight:800;color:#2d6bd6;line-height:1.25;padding:0 10px}
.w0{color:#ff4fa3}.w1{color:#2d9cff}.w2{color:#e07b00}
.eq{font-size:clamp(36px,7vw,64px);font-weight:800;color:#2d6bd6;display:flex;align-items:center;gap:10px;justify-content:center;flex-wrap:wrap}
.frac{display:inline-flex;flex-direction:column;align-items:center;line-height:1;vertical-align:middle;margin:0 4px}
.frac b{border-bottom:4px solid currentColor;padding:0 8px 2px}.frac i{font-style:normal;padding-top:2px}
.fbar{display:flex;width:min(300px,70vw);height:36px;border:4px solid #2d6bd6;border-radius:10px;overflow:hidden;margin:4px auto;background:#fff}
.fbar span{flex:1;border-right:3px solid #2d6bd6}.fbar span:last-child{border-right:0}.fbar span.on{background:#ff4fa3}
.two{display:flex;flex-direction:column;gap:2px}
.blocks{display:flex;gap:8px;align-items:center;flex-wrap:wrap;justify-content:center}
.grp{display:inline-flex;gap:3px;padding:3px;border:3px dashed #b0d8ff;border-radius:10px}
.blk{width:22px;height:22px;background:#2d9cff;border-radius:4px;display:inline-block}.blk.c1{background:#ff4fa3}.blk.c2{background:#2d9cff}.blk.c3{background:#00c853}.blk.qb{background:#ffb300}.blk.gone{background:#ddd;position:relative}
.plus{font-size:28px;font-weight:800;color:#e07b00}
.tn{display:inline-flex;flex-wrap:wrap;gap:3px;align-items:flex-end;max-width:220px;padding:4px 8px;border:3px dashed #b0d8ff;border-radius:10px;justify-content:center}
.tn em{width:100%;text-align:center;font-style:normal;font-size:22px;font-weight:800;color:#2d6bd6}
.rod{width:12px;height:56px;background:#a855f7;border-radius:4px;display:inline-block}
.grid{display:grid;gap:3px;justify-content:center}.grid i{width:13px;height:13px;border-radius:50%;background:#ff4fa3;display:block}
.groups{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}.gp{display:flex;flex-wrap:wrap;gap:3px;max-width:90px;padding:5px;border:3px solid #ddd;border-radius:12px}.gp i{width:14px;height:14px;border-radius:50%;background:#ccc}.gp.on{border-color:#ff4fa3}.gp.on i{background:#ff4fa3}
.shape{width:88px;height:88px}.shape.sm{width:44px;height:44px}
.names{display:flex;gap:14px;flex-wrap:wrap;justify-content:center;font-size:22px;font-weight:800;color:#444}.names span{display:inline-flex;align-items:center;gap:6px}
.slots{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
.slot{width:60px;height:70px;border-radius:14px;border:4px dashed #2d9cff;background:#eaf7ff;font-size:40px;font-weight:800;color:#2d6bd6;display:flex;align-items:center;justify-content:center}
.slot.f{border-style:solid;background:#fff3a8}.slot.ok{background:#b6f5c8;border-color:#00c853}
.tiles{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;padding-bottom:6px}
.tile{width:74px;height:74px;border-radius:18px;border:4px solid #fff;font-size:42px;font-weight:800;color:#fff;box-shadow:0 6px 0 rgba(0,0,0,.25);font-family:inherit}
.tile:nth-child(3n+1){background:#ff4fa3}.tile:nth-child(3n+2){background:#2d9cff}.tile:nth-child(3n){background:#ffb300}
.tile[disabled]{opacity:.25}.tile.next{outline:6px solid #00ff6a;animation:pop .6s infinite}
`;
function injectCss() { if (document.getElementById('ch-css')) return; const s = document.createElement('style'); s.id = 'ch-css'; s.textContent = CSS; document.head.appendChild(s); }

const FLAG = { es: 'ES', en: 'EN' };
// Líneas visibles/leíbles según el modo: es -> español, en -> inglés, bi -> ambos
const langsOf = (mode) => (mode === 'bi' ? ['es', 'en'] : [mode]);
const linesOf = (obj, mode) => langsOf(mode).map((l) => ({ text: obj[l], lang: l }));

export function confetti() {
  const em = ['🎉', '⭐', '🌺', '🎊', '✨', '🥭'];
  for (let i = 0; i < 22; i++) {
    const s = document.createElement('span'); s.className = 'confetti'; s.textContent = em[i % em.length];
    s.style.left = Math.random() * 100 + 'vw'; s.style.animationDelay = Math.random() * 0.4 + 's';
    document.body.appendChild(s); setTimeout(() => s.remove(), 2200);
  }
}

/**
 * Muestra un reto y devuelve una promesa con { correct, firstTry, attempts } cuando la jugadora toca "Siguiente".
 * opts: { skillLabel, autoRead, onAttempt(correct), onClose() }
 */
export function runChallenge(ch, opts = {}) {
  injectCss();
  const mode = ch.mode;
  return new Promise((resolve) => {
    const ov = document.createElement('div'); ov.className = 'ch-overlay';
    ov.innerHTML = `
      <div class="ch-card">
        <div class="ch-top">
          <button class="ch-spk" id="chSpk" aria-label="Escuchar">🔊</button>
          <div class="ch-prompt" id="chPrompt"></div>
          ${mode === 'bi' ? `<button class="ch-spk sm" data-l="es">ES</button><button class="ch-spk sm" data-l="en">EN</button>` : ''}
          ${opts.onClose ? '<button class="ch-close" id="chClose">✖</button>' : ''}
        </div>
        <div class="ch-body">
          <div class="ch-badge" id="chBadge"></div>
          <div class="ch-visual" id="chVisual"></div>
          <div class="ch-note" id="chNote"></div>
          <div id="chAnswer"></div>
        </div>
        <div class="ch-foot" id="chFoot"></div>
      </div>`;
    document.body.appendChild(ov);
    const $ = (id) => ov.querySelector('#' + id);
    const promptEl = $('chPrompt'), visual = $('chVisual'), note = $('chNote'), answer = $('chAnswer'), foot = $('chFoot');

    promptEl.innerHTML = langsOf(mode).map((l) => `<span class="ln">${mode === 'bi' ? `<span class="flag">${FLAG[l]}</span>` : ''}${ch.prompt[l]}</span>`).join('');
    visual.innerHTML = ch.visual;
    if (mode === 'bi' && (ch.type === 'build' || typeof ch.read === 'string')) {
      $('chBadge').innerHTML = ch.lang === 'es' ? 'Esta palabra está en <b>español</b> (ES)' : 'This word is in <b>English</b> (EN)';
    }

    // ---- voz
    const readLines = () => {
      if (ch.read === null || ch.read === undefined) return [];
      if (typeof ch.read === 'string') return [{ text: ch.read, lang: ch.lang }];
      return linesOf(ch.read, mode);
    };
    const speakPrompt = (only) => {
      const p = linesOf(ch.prompt, mode).filter((x) => !only || x.lang === only);
      speakLines([...p, ...(only ? [] : readLines())]);
    };
    $('chSpk').onclick = () => speakPrompt();
    ov.querySelectorAll('[data-l]').forEach((b) => { b.onclick = () => speakPrompt(b.dataset.l); });
    visual.onclick = () => { const r = readLines(); if (r.length) speakLines(r); };
    if (opts.autoRead) setTimeout(() => speakPrompt(), 250);

    // La ayuda visual reemplaza al dibujo, salvo que sea una operación: ahí se queda arriba y la ayuda va debajo.
    const showHelpVisual = () => { if (!ch.help.html) return; visual.innerHTML = ch.visual.includes('class="eq"') ? ch.visual + ch.help.html : ch.help.html; };
    const say = (obj, cls) => { note.className = 'ch-note ' + cls; note.textContent = typeof obj === 'string' ? obj : langsOf(mode).map((l) => obj[l]).join('  ·  '); };
    const sayLines = (obj) => speakLines(linesOf(obj, mode));

    let attempts = 0, done = false;

    function finish(correct) {
      done = true;
      const result = { correct, firstTry: correct && attempts === 1, attempts };
      foot.innerHTML = '<button class="ch-next">Siguiente ➜</button>';
      foot.querySelector('button').onclick = () => { stopSpeech(); ov.remove(); resolve(result); };
    }
    const attempt = (ok) => { attempts++; if (opts.onAttempt) opts.onAttempt(ok); };

    function helpStep(eliminate) {
      showHelpVisual();
      say('', 'help');
      note.textContent = '💡 ' + langsOf(mode).map((l) => ch.help.text[l]).join('  ·  ');
      sayLines(ch.help.text);
      eliminate && eliminate();
    }

    function wrongSfx() { sfx.oops(); }
    function rightSfx() { sfx.coin(); confetti(); }

    if (ch.type === 'build') {
      // ---------- construir palabra ----------
      const target = ch.target.split('');
      let typed = [], used = new Set(), locked = 0;
      answer.innerHTML = `<div class="slots" id="slots"></div><div class="tiles" id="tiles"></div>`;
      const slotsEl = answer.querySelector('#slots'), tilesEl = answer.querySelector('#tiles');
      const draw = (state) => {
        slotsEl.innerHTML = target.map((_, i) => `<div class="slot ${typed[i] ? 'f' : ''} ${state === 'ok' || state === 'show' ? 'ok' : ''}">${typed[i] || ''}</div>`).join('');
        tilesEl.querySelectorAll('.tile').forEach((t, i) => { t.disabled = used.has(i) || done; });
      };
      ch.letters.forEach((L, i) => {
        const b = document.createElement('button'); b.className = 'tile'; b.textContent = L; b.dataset.i = i;
        b.onclick = () => {
          if (done) return; sfx.pop();
          typed.push(L); used.add(i); draw();
          if (typed.length === target.length) check();
        };
        tilesEl.appendChild(b);
      });
      const undo = document.createElement('button'); undo.className = 'tile'; undo.textContent = '⌫'; undo.style.background = '#999';
      undo.onclick = () => {
        if (done || typed.length <= locked) return;
        const L = typed.pop(); // liberar la última ficha usada con esa letra
        for (const idx of [...used].reverse()) if (ch.letters[idx] === L) { used.delete(idx); break; }
        draw();
      };
      tilesEl.appendChild(undo);
      draw();
      function check() {
        const ok = typed.join('') === ch.target;
        attempt(ok);
        if (ok) {
          draw('ok'); rightSfx(); say('¡Muy bien! 🎉', 'ok'); finish(true);
        } else if (attempts === 1) {
          wrongSfx(); typed = [ch.target[0]]; used = new Set(); locked = 1;
          const fi = ch.letters.findIndex((x) => x === ch.target[0]); used.add(fi);
          helpStep(); draw();
          const nxt = ch.letters.findIndex((x, i) => x === ch.target[1] && !used.has(i));
          const tl = tilesEl.querySelectorAll('.tile')[nxt]; if (tl) tl.classList.add('next');
        } else {
          wrongSfx(); typed = target.slice(); draw('show');
          say(ch.explain, 'show'); sayLines(ch.explain); finish(false);
        }
      }
    } else {
      // ---------- elegir opción ----------
      answer.innerHTML = `<div class="ch-opts" id="opts"></div>`;
      const optsEl = answer.querySelector('#opts');
      ch.options.forEach((o) => {
        const b = document.createElement('button'); b.className = 'ch-opt'; b.innerHTML = o.html; b.dataset.v = String(o.value);
        b.onclick = () => {
          if (done) return;
          const ok = String(o.value) === String(ch.answer);
          attempt(ok);
          if (ok) {
            b.classList.add('good'); rightSfx(); say('¡Muy bien! 🎉', 'ok');
            optsEl.querySelectorAll('.ch-opt').forEach((x) => { x.disabled = true; }); finish(true);
          } else if (attempts === 1) {
            wrongSfx(); b.classList.add('nope', 'gone');
            helpStep(() => {
              // quitar otra opción equivocada si quedan más de 2
              const left = [...optsEl.querySelectorAll('.ch-opt:not(.gone)')].filter((x) => x.dataset.v !== String(ch.answer));
              if (optsEl.querySelectorAll('.ch-opt:not(.gone)').length > 2 && left.length) left[Math.floor(Math.random() * left.length)].classList.add('gone');
            });
          } else {
            wrongSfx(); b.classList.add('nope', 'gone');
            optsEl.querySelectorAll('.ch-opt').forEach((x) => { x.disabled = true; if (x.dataset.v === String(ch.answer)) { x.classList.remove('gone'); x.classList.add('good'); } });
            showHelpVisual();
            say(ch.explain, 'show'); sayLines(ch.explain); finish(false);
          }
        };
        optsEl.appendChild(b);
      });
    }

    if (opts.onClose) $('chClose').onclick = () => { stopSpeech(); ov.remove(); opts.onClose(); };
  });
}
