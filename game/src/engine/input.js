// input.js — EMBERFALL's input: a held-key set, an edge-triggered pressed
// set cleared each frame, mouse position/click in game coordinates, and a
// left-half virtual stick for touch. It only records; main decides what
// each key means in each screen mode.
import { NUMBERS } from '../data/numbers.js';

// F17: right-side touch action buttons (same key codes as the keyboard,
// so main's action flow is identical). Right edge, clear of the bottom
// pack bar; hidden while a panel is open (main flips buttonsActive).
export const TOUCH_BUTTONS = [
  { code: 'KeyE', label: 'E', sub: 'GATHER', x: 1176, y: 268, w: 88, h: 62 },
  { code: 'KeyF', label: 'F', sub: 'STOKE', x: 1176, y: 342, w: 88, h: 62 },
  { code: 'KeyQ', label: 'Q', sub: 'ATTACK', x: 1176, y: 416, w: 88, h: 62 },
  { code: 'KeyZ', label: 'Z', sub: 'REST', x: 1176, y: 490, w: 88, h: 62 },
];
export function touchButtonAt(x, y) {
  return TOUCH_BUTTONS.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) || null;
}

export function createInput(canvas) {
  const input = {
    keys: new Set(), pressed: new Set(),
    mouse: { x: 0, y: 0, clicked: false, down: false },
    touchVec: { x: 0, y: 0, active: false },
    wheel: 0,               // F1: accumulated wheel notches for panel scrolling
    touchUsed: false,       // F17: becomes true on the first touch
    buttonsActive: true,    // F17: main disables while a panel is open
    touchButtons: TOUCH_BUTTONS,
    attach() {
      window.addEventListener('keydown', (e) => {
        if (!input.keys.has(e.code)) input.pressed.add(e.code);
        input.keys.add(e.code);
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
      });
      window.addEventListener('keyup', (e) => input.keys.delete(e.code));
      window.addEventListener('blur', () => input.keys.clear());
      const toGame = (clientX, clientY) => {
        const r = canvas.getBoundingClientRect();
        return { x: (clientX - r.left) * (NUMBERS.viewW / r.width), y: (clientY - r.top) * (NUMBERS.viewH / r.height) };
      };
      canvas.addEventListener('wheel', (e) => { input.wheel += Math.sign(e.deltaY); e.preventDefault(); }, { passive: false });
      canvas.addEventListener('mousemove', (e) => { const p = toGame(e.clientX, e.clientY); input.mouse.x = p.x; input.mouse.y = p.y; });
      canvas.addEventListener('mousedown', (e) => { const p = toGame(e.clientX, e.clientY); input.mouse.x = p.x; input.mouse.y = p.y; input.mouse.clicked = true; input.mouse.down = true; });
      window.addEventListener('mouseup', () => { input.mouse.down = false; });
      let stickId = null, stickStart = null;
      const buttonTouches = new Map(); // touch id -> key code (F17)
      canvas.addEventListener('touchstart', (e) => {
        input.touchUsed = true;
        for (const t of e.changedTouches) {
          const p = toGame(t.clientX, t.clientY);
          const btn = input.buttonsActive ? touchButtonAt(p.x, p.y) : null;
          if (btn) {
            buttonTouches.set(t.identifier, btn.code);
            if (!input.keys.has(btn.code)) input.pressed.add(btn.code);
            input.keys.add(btn.code);
          }
          else if (p.x < NUMBERS.viewW / 2 && stickId === null) { stickId = t.identifier; stickStart = p; input.touchVec.active = true; }
          else { input.mouse.x = p.x; input.mouse.y = p.y; input.mouse.clicked = true; }
        }
        e.preventDefault();
      }, { passive: false });
      canvas.addEventListener('touchmove', (e) => {
        for (const t of e.changedTouches) {
          if (t.identifier === stickId && stickStart) {
            const p = toGame(t.clientX, t.clientY);
            const dx = (p.x - stickStart.x) / 60, dy = (p.y - stickStart.y) / 60;
            const len = Math.hypot(dx, dy) || 1;
            const cl = Math.min(1, len);
            input.touchVec.x = (dx / len) * cl; input.touchVec.y = (dy / len) * cl;
          }
        }
        e.preventDefault();
      }, { passive: false });
      const endTouch = (e) => {
        for (const t of e.changedTouches) {
          if (t.identifier === stickId) { stickId = null; stickStart = null; input.touchVec = { x: 0, y: 0, active: false }; }
          const code = buttonTouches.get(t.identifier);
          if (code) { buttonTouches.delete(t.identifier); input.keys.delete(code); }
        }
      };
      canvas.addEventListener('touchend', endTouch);
      canvas.addEventListener('touchcancel', endTouch);
    },
    moveVector() {
      let x = 0, y = 0;
      if (input.keys.has('KeyA') || input.keys.has('ArrowLeft')) x -= 1;
      if (input.keys.has('KeyD') || input.keys.has('ArrowRight')) x += 1;
      if (input.keys.has('KeyW') || input.keys.has('ArrowUp')) y -= 1;
      if (input.keys.has('KeyS') || input.keys.has('ArrowDown')) y += 1;
      if (x === 0 && y === 0 && input.touchVec.active) return { x: input.touchVec.x, y: input.touchVec.y };
      const len = Math.hypot(x, y) || 1;
      return { x: x / len, y: y / len };
    },
    endFrame() { input.pressed.clear(); input.mouse.clicked = false; },
  };
  return input;
}
