// Pantallas a pantalla completa (menús, tienda, álbum...) con estilo propio.
const CSS = `
.sheet{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;background:rgba(20,40,90,.55);
  padding:calc(10px + env(safe-area-inset-top,0px)) calc(14px + env(safe-area-inset-right,0px)) calc(10px + env(safe-area-inset-bottom,0px)) calc(14px + env(safe-area-inset-left,0px));
  font-family:"Trebuchet MS",system-ui,sans-serif;touch-action:manipulation;-webkit-user-select:none;user-select:none}
.sheet.solid{background:linear-gradient(180deg,#4fd8ff,#ffe8a8)}
.scard,.sbody{touch-action:pan-y}
.scard{width:min(860px,100%);max-height:100%;overflow:auto;background:#fff;border:5px solid #fff;border-radius:28px;box-shadow:0 8px 0 rgba(0,0,0,.2);display:flex;flex-direction:column}
.shead{display:flex;align-items:center;gap:10px;padding:10px 16px;background:#ff4fa3;color:#fff;font-size:26px;font-weight:800}
.shead .sx{margin-left:auto;background:rgba(255,255,255,.25);border:3px solid #fff;color:#fff;border-radius:16px;font-size:22px;padding:4px 14px;font-weight:800;font-family:inherit}
.sbody{padding:14px 16px;overflow:auto;color:#234;font-size:20px;font-weight:700}
.sbody h3{margin:12px 0 6px;color:#2d6bd6;font-size:20px}
.sgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px}
.mbtn{min-height:68px;border-radius:24px;border:4px solid #fff;color:#fff;font-size:24px;font-weight:800;font-family:inherit;box-shadow:0 6px 0 rgba(0,0,0,.25);padding:6px 16px;background:#ff4fa3;display:flex;align-items:center;justify-content:center;gap:8px;text-align:center}
.mbtn:active{transform:translateY(4px);box-shadow:0 2px 0 rgba(0,0,0,.25)}
.mbtn.b{background:#2d9cff}.mbtn.g{background:#00c853}.mbtn.y{background:#ffb300}.mbtn.p{background:#a855f7}.mbtn.r{background:#ff3b3b}.mbtn.gray{background:#99a}
.mbtn.sel{outline:6px solid #ff2e8a}
.mbtn[disabled]{opacity:.45}
.mbtn small{display:block;font-size:14px;font-weight:700;opacity:.95}
.row{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
.sin{width:100%;font-size:26px;font-weight:800;padding:10px 14px;border:4px solid #b0d8ff;border-radius:18px;font-family:inherit;color:#234;box-sizing:border-box;-webkit-user-select:text;user-select:text}
.lab{display:block;margin:10px 0 2px;font-size:16px;color:#567}
.big{font-size:44px;font-weight:800}
.titlebig{font-size:clamp(38px,8vw,76px);font-weight:800;color:#fff;text-align:center;text-shadow:0 6px 0 rgba(0,0,0,.3);line-height:1.05;margin:0 0 20px}
.stk{border-radius:20px;border:4px solid #fff;background:#fff3a8;text-align:center;padding:8px;box-shadow:0 4px 0 rgba(0,0,0,.2)}
.stk .i{font-size:50px}.stk.lock{background:#ddd;filter:grayscale(1);opacity:.7}.stk small{display:block;font-size:14px;color:#567}
.keys{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;max-width:330px;margin:8px auto}
.bar{height:16px;border-radius:8px;background:#e6eefc;overflow:hidden}.bar i{display:block;height:100%;background:#00c853}
.tbl{width:100%;border-collapse:collapse;font-size:17px}.tbl td,.tbl th{padding:6px;border-bottom:2px solid #eef;text-align:left}
.photo{max-width:100%;max-height:52vh;border-radius:18px;border:5px solid #fff;box-shadow:0 6px 0 rgba(0,0,0,.25)}
`;
let css = false;
export function injectModalCss() { if (css) return; css = true; const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); }

/** Abre una pantalla. Devuelve { el, body, close }. */
export function openSheet(title, html, { solid = false, closable = true, onClose } = {}) {
  injectModalCss();
  const el = document.createElement('div'); el.className = 'sheet' + (solid ? ' solid' : '');
  el.innerHTML = `<div class="scard"><div class="shead"><span>${title}</span>${closable ? '<button class="sx">✖</button>' : ''}</div><div class="sbody">${html}</div></div>`;
  document.body.appendChild(el);
  const api = { el, body: el.querySelector('.sbody'), close() { el.remove(); if (onClose) onClose(); } };
  const x = el.querySelector('.sx'); if (x) x.onclick = () => api.close();
  return api;
}

/** Pregunta Sí/No con botones grandes. */
export function ask(text, yes = 'Sí', no = 'No') {
  return new Promise((res) => {
    const s = openSheet('Pregunta', `<p style="font-size:24px">${text}</p><div class="row"><button class="mbtn g" id="y">${yes}</button><button class="mbtn r" id="n">${no}</button></div>`, { closable: false });
    s.el.style.zIndex = 90;
    s.el.querySelector('#y').onclick = () => { s.close(); res(true); };
    s.el.querySelector('#n').onclick = () => { s.close(); res(false); };
  });
}
export function tell(title, html, btn = '¡Listo!') {
  return new Promise((res) => {
    const s = openSheet(title, `${html}<div class="row" style="margin-top:14px"><button class="mbtn g" id="ok">${btn}</button></div>`, { closable: false });
    s.el.style.zIndex = 90;
    s.el.querySelector('#ok').onclick = () => { s.close(); res(); };
  });
}
