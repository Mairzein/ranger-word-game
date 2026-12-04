// SHIFTWORD — boot and the one loop: queued input events are applied, then
// the renderer paints the world. No animation loop is needed beyond input
// (a word game is turn-based), but we repaint on requestAnimationFrame after
// every event batch so feedback lands instantly, and once at boot so the
// loading time can be measured and shown on screen.
//
// ?seed=N fixes the secret word. ?shot=start|play|end (with &seed=N) stages
// that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { SEED } from './config.js';
import { createRandom } from './random.js';
import { createWorld } from './world.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';
import { sound } from './sound.js';

const bootStart = performance.now();
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : SEED;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
let loadMs = 0;

function announce(message) {
  status.textContent = message;
}

function paint() {
  if (loadMs === 0) loadMs = Math.max(1, Math.round(performance.now() - bootStart));
  renderer.draw(world.state, loadMs);
}

function runShot(name) {
  stageShot(name, world);
  let painted = 0;
  function shotPaint() {
    paint();
    painted += 1;
    if (painted < 2) requestAnimationFrame(shotPaint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(shotPaint);
}

function runGame() {
  const input = createInput();

  canvas.addEventListener('pointerdown', (event) => {
    const key = renderer.pickKey(event.clientX, event.clientY);
    if (key) input.pushKey(key);
    else if (world.state.over) input.pushKey('ENTER');
  });

  function applyEvents() {
    let changed = false;
    for (const ev of input.takeEvents()) {
      if (ev.type === 'letter') {
        if (world.typeLetter(ev.ch)) sound.type();
        changed = true;
      } else if (ev.type === 'backspace') {
        if (world.backspace()) sound.erase();
        changed = true;
      } else if (ev.type === 'freeze') {
        if (world.useFreeze()) sound.freeze();
        changed = true;
      } else if (ev.type === 'enter') {
        if (world.state.over) {
          world.reset();
          changed = true;
          announce('New game. Guess the shifting 5-letter word.');
        } else {
          const result = world.submit();
          if (result === 'won') { sound.win(); announce(`Won in ${world.state.guesses.length} guesses.`); }
          else if (result === 'lost') { sound.lose(); announce('Game over. Out of guesses.'); }
          else if (result === 'short') { sound.bad(); announce('Type 5 letters first.'); }
          else sound.good();
          changed = true;
        }
      }
    }
    if (changed) requestAnimationFrame(paint);
  }

  // Poll the queue on a light timer; key presses also wake it via keydown's
  // default flow through the same timer (max 30 ms latency, no busy loop).
  setInterval(applyEvents, 30);
  announce('SHIFTWORD. Type letters, Enter to guess. The secret rotates after every guess. Press 0 to freeze once.');
  requestAnimationFrame(paint);
}

if (shot) runShot(shot);
else runGame();
