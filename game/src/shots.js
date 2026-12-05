// SHIFTWORD Entry 4 — staged shot states (Cabang C strip).
// All three shots are REAL gameplay frames driven through the real rules:
// no cover screen, no composited frames, no fake pixels. The secret is
// never shown before winning, and the base word and its shifted form never
// appear together. Shots are deterministic from the seed.
import { WORDS } from './words.js';
import { armFreeze, newGame, rotateLeft, submitGuess } from './world.js';

// Probe guesses: words from the list, in order, that can never accidentally
// win — they are neither the secret nor any rotation of it.
function probeGuesses(state, count) {
  const banned = new Set();
  for (let k = 0; k < 5; k++) banned.add(rotateLeft(state.secret, k));
  banned.add(state.secret);
  const out = [];
  for (const w of WORDS) {
    if (out.length >= count) break;
    if (!banned.has(w) && !out.includes(w)) out.push(w);
  }
  return out;
}

function playWords(state, words) {
  for (const w of words) {
    state.current = w;
    const ok = submitGuess(state);
    if (!ok) throw new Error(`shot driver could not submit probe word ${w}`);
  }
  return state;
}

function typePrefix(state, word, n) {
  state.current = word.slice(0, n);
  return state;
}

// Shot 1 — THE TWIST, once, inside gameplay: guess 1 submitted, the row
// caught mid-rotation (flash frozen at half slide), meter at SHIFT 1, and
// guess 2 half-typed. No base+shifted pair is shown; the rotation itself
// is the visible twist.
function stageTwist(seed) {
  const state = newGame(seed);
  const probes = probeGuesses(state, 2);
  playWords(state, [probes[0]]);
  state.flash = { row: 0, t: 0.5, frozen: false };
  return typePrefix(state, probes[1], 3);
}

// Shot 2 — THE DECISION: guess 5 of 6, FREEZE armed (ice-framed active row,
// token committed to this guess), shifted form half-typed, meter at SHIFT 4.
function stageMid(seed) {
  const state = newGame(seed);
  const probes = probeGuesses(state, 5);
  playWords(state, probes.slice(0, 4));
  armFreeze(state);
  return typePrefix(state, probes[4], 3);
}

// Shot 3 — THE WIN, green-dominant: four probes, then the real shifted form
// typed as guess 5. The win panel shows the secret in five green tiles.
function stageWin(seed) {
  const state = newGame(seed);
  const probes = probeGuesses(state, 4);
  playWords(state, probes);
  const winWord = rotateLeft(state.secret, state.rotations);
  state.current = winWord;
  const ok = submitGuess(state);
  if (!ok || state.status !== 'won') throw new Error('shot driver could not stage the win');
  return state;
}

// Defense in depth (P0 lesson from Entry 3): a staged pre-win frame must
// never show the secret or any rotation of it. The test suite checks this
// from outside; the staging code itself refuses to produce such a state.
function assertNoLeak(state) {
  if (state.status === 'won') return; // after winning, the secret may show
  const shown = [...state.guesses, state.current].map((w) => w.toUpperCase()).filter(Boolean);
  for (let k = 0; k < 5; k++) {
    const rot = rotateLeft(state.secret, k).toUpperCase();
    if (shown.includes(rot)) {
      throw new Error(`shot would leak the secret rotation ${rot} before winning`);
    }
  }
}

export function stageShot(seed, name) {
  let state;
  if (name === 'twist') state = stageTwist(seed);
  else if (name === 'mid') state = stageMid(seed);
  else if (name === 'win') state = stageWin(seed);
  else throw new Error(`unknown shot: ${name}`);
  assertNoLeak(state);
  return state;
}
