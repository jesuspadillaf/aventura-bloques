// Controles táctiles: joystick, arrastre para girar la cámara y botones grandes.
export function createTouchControls(input) {
  const joy = document.getElementById('joy');
  const knob = joy.querySelector('.knob');
  const look = document.getElementById('look');
  const R = 60; // recorrido máximo del botón del joystick (px)

  let joyId = null;
  function joyMove(e) {
    const r = joy.getBoundingClientRect();
    let dx = e.clientX - (r.left + r.width / 2);
    let dy = e.clientY - (r.top + r.height / 2);
    const len = Math.hypot(dx, dy);
    if (len > R) { dx = dx / len * R; dy = dy / len * R; }
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
    const m = Math.min(1, len / R);
    input.moveX = len > 8 ? dx / R : 0;
    input.moveY = len > 8 ? dy / R : 0;
    input.touchMag = m;
  }
  function joyEnd() {
    joyId = null; knob.style.transform = '';
    input.moveX = 0; input.moveY = 0; input.touchMag = 0;
  }
  joy.addEventListener('pointerdown', (e) => { joyId = e.pointerId; joy.setPointerCapture(e.pointerId); joyMove(e); e.preventDefault(); });
  joy.addEventListener('pointermove', (e) => { if (e.pointerId === joyId) joyMove(e); });
  joy.addEventListener('pointerup', (e) => { if (e.pointerId === joyId) joyEnd(); });
  joy.addEventListener('pointercancel', joyEnd);

  // Girar cámara arrastrando en la mitad derecha.
  let lookId = null, lx = 0, ly = 0;
  look.addEventListener('pointerdown', (e) => { lookId = e.pointerId; look.setPointerCapture(e.pointerId); lx = e.clientX; ly = e.clientY; });
  look.addEventListener('pointermove', (e) => {
    if (e.pointerId !== lookId) return;
    input.lookDX += e.clientX - lx; input.lookDY += e.clientY - ly;
    lx = e.clientX; ly = e.clientY;
  });
  const lookEnd = (e) => { if (e.pointerId === lookId) lookId = null; };
  look.addEventListener('pointerup', lookEnd);
  look.addEventListener('pointercancel', lookEnd);

  // Botones: mantener pulsado = true; "pressed" dura un cuadro.
  function bindButton(id, key) {
    const el = document.getElementById(id);
    el.addEventListener('pointerdown', (e) => { input[key] = true; input[key + 'Pressed'] = true; el.classList.add('down'); e.preventDefault(); e.stopPropagation(); });
    const up = () => { input[key] = false; el.classList.remove('down'); };
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('pointerleave', up);
  }
  bindButton('btnJump', 'jump');
  bindButton('btnAct', 'action');
  bindButton('btnPet', 'pet');

  // Sin zoom, sin menú contextual, sin doble toque.
  ['gesturestart', 'gesturechange', 'gestureend', 'contextmenu', 'dblclick'].forEach((t) =>
    document.addEventListener(t, (e) => e.preventDefault()));
  const UI = '.sheet, #dialog, #panel, .ch-overlay';       // en menús sí se puede desplazar y tocar rápido
  document.addEventListener('touchmove', (e) => { if (!(e.target.closest && e.target.closest(UI))) e.preventDefault(); }, { passive: false });
  let lastEnd = 0;
  document.addEventListener('touchend', (e) => { const n = Date.now(); if (n - lastEnd < 350 && !(e.target.closest && e.target.closest(UI))) e.preventDefault(); lastEnd = n; }, { passive: false });
}
