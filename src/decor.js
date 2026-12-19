// Adornos para la casa (se compran en el puesto de raspas y se colocan en el estante).
import * as THREE from '../lib/three.module.js';
import { block } from './characters/voxel.js';

export const DECOR = [
  { id: 'planta', icon: '🪴', name: 'Plantita', price: 12 },
  { id: 'osito', icon: '🧸', name: 'Osito', price: 15 },
  { id: 'trofeo', icon: '🏆', name: 'Trofeo', price: 20 },
  { id: 'estrella', icon: '⭐', name: 'Estrella', price: 18 },
  { id: 'cactus', icon: '🌵', name: 'Cactus', price: 14 },
  { id: 'globo', icon: '🎈', name: 'Globo', price: 16 },
  { id: 'pastel', icon: '🎂', name: 'Pastel', price: 22 },
  { id: 'cohete', icon: '🚀', name: 'Cohete', price: 25 },
  { id: 'corazon', icon: '💖', name: 'Corazón', price: 10 },
];

function model(id) {
  const g = new THREE.Group(); const b = (...a) => g.add(block(...a));
  switch (id) {
    case 'planta': b(0.34, 0.26, 0.34, 0xff6b3d, 0, 0.13, 0); b(0.1, 0.3, 0.1, 0x00a84a, 0, 0.4, 0); b(0.3, 0.14, 0.14, 0x00c853, 0, 0.58, 0); b(0.14, 0.14, 0.3, 0x00c853, 0, 0.64, 0); break;
    case 'osito': b(0.34, 0.3, 0.26, 0xc88a4a, 0, 0.15, 0); b(0.26, 0.24, 0.24, 0xd9a05a, 0, 0.42, 0); b(0.1, 0.1, 0.1, 0xc88a4a, -0.12, 0.58, 0); b(0.1, 0.1, 0.1, 0xc88a4a, 0.12, 0.58, 0); break;
    case 'trofeo': b(0.3, 0.1, 0.3, 0x6b4226, 0, 0.05, 0); b(0.1, 0.22, 0.1, 0xffd23f, 0, 0.21, 0); b(0.32, 0.26, 0.22, 0xffd23f, 0, 0.45, 0); break;
    case 'estrella': b(0.4, 0.14, 0.12, 0xffd23f, 0, 0.3, 0); b(0.14, 0.4, 0.12, 0xffd23f, 0, 0.3, 0); b(0.28, 0.28, 0.12, 0xffe680, 0, 0.3, 0); b(0.14, 0.2, 0.14, 0x6b4226, 0, 0.1, 0); break;
    case 'cactus': b(0.34, 0.2, 0.34, 0xff6b3d, 0, 0.1, 0); b(0.18, 0.5, 0.18, 0x00a84a, 0, 0.45, 0); b(0.2, 0.1, 0.1, 0x00a84a, -0.16, 0.5, 0); b(0.1, 0.2, 0.1, 0x00a84a, -0.24, 0.58, 0); break;
    case 'globo': b(0.04, 0.4, 0.04, 0xffffff, 0, 0.2, 0); b(0.34, 0.4, 0.34, 0xff3b3b, 0, 0.6, 0); b(0.2, 0.1, 0.2, 0xff3b3b, 0, 0.88, 0); break;
    case 'pastel': b(0.46, 0.22, 0.46, 0xff9ecb, 0, 0.11, 0); b(0.34, 0.16, 0.34, 0xfff3a8, 0, 0.3, 0); b(0.05, 0.14, 0.05, 0xff3b3b, 0, 0.45, 0); break;
    case 'cohete': b(0.2, 0.46, 0.2, 0xffffff, 0, 0.3, 0); b(0.14, 0.16, 0.14, 0xff3b3b, 0, 0.62, 0); b(0.4, 0.1, 0.1, 0x2d9cff, 0, 0.14, 0); b(0.1, 0.1, 0.4, 0x2d9cff, 0, 0.14, 0); break;
    default: b(0.3, 0.14, 0.14, 0xff4fa3, 0, 0.3, 0); b(0.14, 0.3, 0.14, 0xff4fa3, 0, 0.3, 0); b(0.34, 0.34, 0.14, 0xff4fa3, 0, 0.32, 0);
  }
  return g;
}

/** Pone en los huecos del estante los adornos que tiene esta jugadora. */
export function applyDecor(scene, world, profile, store) {
  (store.list || []).forEach((m) => scene.remove(m)); store.list = [];
  (profile.decor || []).forEach((id, i) => {
    const slot = world.decorSlots[i]; if (!slot) return;
    const m = model(id); m.position.set(slot.x, slot.y, slot.z); scene.add(m); store.list.push(m);
  });
}
