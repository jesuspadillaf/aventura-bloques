// Teclado para pruebas en computadora: WASD/flechas, espacio (saltar), E (acción), Q (acariciar).
export function createKeyboardControls(input) {
  const down = new Set();
  const map = { jump: ['Space'], action: ['KeyE'], pet: ['KeyQ'] };

  function recompute() {
    const l = down.has('KeyA') || down.has('ArrowLeft');
    const r = down.has('KeyD') || down.has('ArrowRight');
    const u = down.has('KeyW') || down.has('ArrowUp');
    const d = down.has('KeyS') || down.has('ArrowDown');
    input.keyX = (r ? 1 : 0) - (l ? 1 : 0);
    input.keyY = (d ? 1 : 0) - (u ? 1 : 0);
    input.keyLook = (down.has('KeyE') && false) ? 0 : (down.has('KeyZ') ? -1 : 0) + (down.has('KeyX') ? 1 : 0);
  }
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
    if (!down.has(e.code)) {
      for (const k in map) if (map[k].includes(e.code)) { input[k + 'Pressed'] = true; }
    }
    down.add(e.code);
    for (const k in map) if (map[k].includes(e.code)) input[k] = true;
    recompute();
  });
  window.addEventListener('keyup', (e) => {
    down.delete(e.code);
    for (const k in map) if (map[k].includes(e.code)) input[k] = false;
    recompute();
  });

  // En computadora también se puede girar la cámara arrastrando con el ratón.
  let drag = false, lx = 0, ly = 0;
  const cv = document.getElementById('game');
  window.addEventListener('mousedown', (e) => { if (e.target.closest('.btn,#joy')) return; drag = true; lx = e.clientX; ly = e.clientY; });
  window.addEventListener('mouseup', () => { drag = false; });
  window.addEventListener('mousemove', (e) => {
    if (!drag) return;
    input.lookDX += e.clientX - lx; input.lookDY += e.clientY - ly; lx = e.clientX; ly = e.clientY;
  });
  void cv;
}
