// SHIFTWORD Entry 4 — input: physical keyboard + on-screen keyboard clicks.
// Pure key handling (no DOM reads here except the canvas listener wiring in
// main.js). Click hit-testing reuses the layout render.js draws, so what you
// tap is exactly what you see.
import { KEYBOARD_ROWS, WORD_LEN } from './config.js';
import { addLetter, armFreeze, backspace, submitGuess } from './world.js';
import { computeLayout } from './render.js';

// Returns what happened: 'letter' | 'submit' | 'back' | 'freeze' | 'none'.
export function handleKey(state, key) {
  if (state.status === 'won' || state.status === 'lost') {
    // Enter or Space restarts from the end screen.
    if (key === 'Enter' || key === ' ') return 'again';
    return 'none';
  }
  if (key === 'Enter') return submitGuess(state) ? 'submit' : 'none';
  if (key === 'Backspace') {
    backspace(state);
    return 'back';
  }
  if (key === '0') return armFreeze(state) ? 'freeze' : 'none';
  if (/^[a-zA-Z]$/.test(key) && state.current.length < WORD_LEN) {
    addLetter(state, key);
    return 'letter';
  }
  return 'none';
}

// Click at canvas coordinates (x, y) in the 768x480 view space.
// Returns the same action tags as handleKey, plus 'again' on PLAY AGAIN.
export function handleClick(state, x, y) {
  const L = computeLayout();
  if ((state.status === 'won' || state.status === 'lost') && L.again) {
    const b = L.again;
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return 'again';
    return 'none';
  }
  if (state.status !== 'playing') return 'none';
  // FREEZE button.
  const f = L.freeze;
  if (x >= f.x && x <= f.x + f.w && y >= f.y && y <= f.y + f.h) {
    return armFreeze(state) ? 'freeze' : 'none';
  }
  // On-screen keyboard.
  for (const row of L.keys) {
    for (const k of row) {
      if (x >= k.x && x <= k.x + k.w && y >= k.y && y <= k.y + k.h) {
        if (k.label === 'ENTER') return submitGuess(state) ? 'submit' : 'none';
        if (k.label === '\u232b') {
          backspace(state);
          return 'back';
        }
        if (state.current.length < WORD_LEN) {
          addLetter(state, k.label.toLowerCase());
          return 'letter';
        }
        return 'none';
      }
    }
  }
  return 'none';
}

export { KEYBOARD_ROWS };
