// SHIFTWORD Entry 4 — game rules (Proposal A, unchanged mechanics).
// The secret W rotates one step left after every guess unless FREEZE holds it.
// Feedback is ALWAYS scored against the BASE word W. You win by typing the
// CURRENTLY-SHIFTED form rotateLeft(W, shift) — typing the base word at
// shift != 0 scores five greens but does NOT win.
import { WORDS } from './words.js';
import { randomIndex } from './random.js';
import { MAX_GUESSES, SEED, WORD_LEN } from './config.js';

export function rotateLeft(w, n) {
  const k = ((n % w.length) + w.length) % w.length;
  return w.slice(k) + w.slice(0, k);
}

export function pickSecret(seed) {
  return WORDS[randomIndex(seed, WORDS.length)];
}

// Two-pass Wordle scoring against the BASE word (greens first, then yellows
// with letter counts). Returns an array of 'green' | 'yellow' | 'gray'.
export function scoreGuess(guess, secret) {
  const marks = new Array(WORD_LEN).fill('gray');
  const counts = Object.create(null);
  for (const ch of secret) counts[ch] = (counts[ch] || 0) + 1;
  for (let i = 0; i < WORD_LEN; i++) {
    if (guess[i] === secret[i]) {
      marks[i] = 'green';
      counts[guess[i]] -= 1;
    }
  }
  for (let i = 0; i < WORD_LEN; i++) {
    if (marks[i] !== 'green' && counts[guess[i]] > 0) {
      marks[i] = 'yellow';
      counts[guess[i]] -= 1;
    }
  }
  return marks;
}

export function newGame(seed = SEED) {
  return {
    secret: pickSecret(seed),
    seed,
    guesses: [], // submitted guesses (lowercase)
    marks: [], // parallel feedback arrays
    current: '', // letters typed for the active guess
    rotations: 0, // shift count — THE single source of truth for every label
    freezeTokens: 1,
    freezeArmed: false, // token committed to this guess, spent on submit
    status: 'playing', // 'playing' | 'won' | 'lost'
    message: '',
    score: 0,
    // Rotation flash: after a submit, the submitted row visibly slides left
    // (first tile wraps to the end) for ROTATION_FLASH_MS. { row, t, frozen }
    // with t in [0, 1]; null when no flash is playing. Staged shots freeze it.
    flash: null,
  };
}

export function shiftedForm(state) {
  return rotateLeft(state.secret, state.rotations);
}

export function addLetter(state, ch) {
  if (state.status !== 'playing' || state.current.length >= WORD_LEN) return;
  state.current += ch.toLowerCase();
}

export function backspace(state) {
  if (state.status !== 'playing') return;
  state.current = state.current.slice(0, -1);
}

// Arm FREEZE for the next guess: that guess will not rotate the secret.
// The token is spent when the guess is submitted, not when armed.
export function armFreeze(state) {
  if (state.status !== 'playing' || state.freezeTokens <= 0 || state.freezeArmed) return false;
  state.freezeArmed = true;
  return true;
}

// Submit the typed guess. Returns true when a guess was accepted.
// Win is checked FIRST: the shifted form wins even though it is not a
// dictionary word. Otherwise the guess must be in the word list.
export function submitGuess(state) {
  if (state.status !== 'playing' || state.current.length !== WORD_LEN) return false;
  const guess = state.current;
  const shifted = shiftedForm(state);
  const used = state.guesses.length + 1;

  if (guess === shifted) {
    const wasFrozen = state.freezeArmed;
    state.guesses.push(guess);
    state.marks.push(scoreGuess(guess, state.secret));
    state.score = (MAX_GUESSES + 1 - used) * 100;
    state.status = 'won';
    state.message = `${state.secret.toUpperCase()} \u2192 ${guess.toUpperCase()} \u00b7 Shift ${state.rotations} \u00b7 in ${used} guesses \u00b7 Score ${state.score}`;
    state.current = '';
    // A frozen winning guess holds still instead of sliding (same rule as
    // any frozen submit: the ice frame, not the rotation, is shown).
    state.flash = { row: state.guesses.length - 1, t: 0, frozen: wasFrozen };
    return true;
  }

  if (!WORDS.includes(guess)) {
    state.message = 'Not in word list.';
    return false;
  }

  const marks = scoreGuess(guess, state.secret);
  state.guesses.push(guess);
  state.marks.push(marks);
  const wasFrozen = state.freezeArmed;
  if (wasFrozen) {
    state.freezeArmed = false;
    state.freezeTokens -= 1;
  } else {
    state.rotations += 1;
  }
  state.flash = { row: state.guesses.length - 1, t: 0, frozen: wasFrozen };
  state.current = '';
  if (guess === state.secret) {
    state.message = 'Right word \u2014 wrong shift! Type the shifted form.';
  } else if (state.guesses.length >= MAX_GUESSES) {
    state.status = 'lost';
    state.message = `Out of guesses. The word was ${state.secret.toUpperCase()}.`;
  } else {
    state.message = '';
  }
  return true;
}

// Advance the rotation flash by dt milliseconds (called from the main loop).
export function tickFlash(state, dtMs, flashMs) {
  if (!state.flash) return;
  state.flash.t += dtMs / flashMs;
  if (state.flash.t >= 1) state.flash = null;
}
