// SHIFTWORD Entry 4 — entry point. No cover screen: the game opens
// directly on the play grid (Cabang C strip — every frame is gameplay).
// `?shot=twist|mid|win&seed=...` stages a deterministic shot state and
// renders it once; `window.__shotReady` signals the screenshot harness.
import { ROTATION_FLASH_MS, SEED, VIEW_H, VIEW_W } from './config.js';
import { newGame, tickFlash } from './world.js';
import { drawGame } from './render.js';
import { handleClick, handleKey } from './input.js';
import { stageShot } from './shots.js';
import { beep } from './sound.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const statusEl = document.getElementById('status');

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || SEED) || SEED;

let state = newGame(seed);
let last = performance.now();

// Screen-reader status line: the game state in words, updated on every
// render (the canvas itself is silent to assistive tech).
function announce(s) {
  const bits = [`Guess ${s.guesses.length + 1} of 6`, `Shift ${s.rotations}`];
  if (s.status === 'won') bits.push(`Solved, score ${s.score}`);
  else if (s.status === 'lost') bits.push(`Out of guesses, the word was ${s.secret}`);
  else if (s.message) bits.push(s.message);
  statusEl.textContent = bits.join('. ');
}

if (shotName) {
  // Staged shot: drive the real game to the staged state, render once.
  state = stageShot(seed, shotName);
  drawGame(ctx, state);
  announce(state);
  window.__shotReady = true;
} else {
  const frame = (now) => {
    const dt = Math.min(100, now - last);
    last = now;
    tickFlash(state, dt, ROTATION_FLASH_MS);
    drawGame(ctx, state);
    announce(state);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);

  const act = (action) => {
    if (action === 'again') {
      state = newGame(seed);
      beep('again');
    } else if (action === 'submit') {
      // Win and loss get their own sound; a plain submit keeps its click.
      beep(state.status === 'won' ? 'win' : state.status === 'lost' ? 'lose' : 'submit');
    } else if (action !== 'none') {
      beep(action);
    }
  };

  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    act(handleKey(state, e.key));
    if (['Enter', 'Backspace', ' '].includes(e.key)) e.preventDefault();
  });

  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * VIEW_W;
    const y = ((e.clientY - rect.top) / rect.height) * VIEW_H;
    act(handleClick(state, x, y));
  });
}
