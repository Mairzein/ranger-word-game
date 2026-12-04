// SHIFTWORD — Entry 2 rules and state, with no drawing and no browser in it.
//
// ENTRY 2 = Proposal A (Endo design §13.2, the ONLY change from Entry 1):
// feedback for a guess is ALWAYS scored against the BASE word W (the secret
// at Shift 0), so colours never go stale — but a guess only WINS when it
// equals the secret's CURRENT shifted form, rotateLeft(W, rotations). Typing
// the base word itself at Shift != 0 scores five greens yet does NOT win:
// "Right word — wrong shift! Type the shifted form."
// The base word still ROTATES one place to the left after every guess
// (ABCDE -> BCDEA) for the win check. The player holds 1 FREEZE token per
// game: spending it skips the next rotation.
//
// Feedback per letter: 'correct' (right letter, right place), 'present'
// (letter is in the secret, another place, with duplicates counted the
// standard way: greens consume first, then yellows up to the remaining
// count), 'absent' (not in the secret beyond the counted copies).

import { MAX_GUESSES, WORD_LEN } from './config.js';
import { WORDS } from './words.js';
import { rotateLeft } from './random.js';

export const MARK_CORRECT = 'correct';
export const MARK_PRESENT = 'present';
export const MARK_ABSENT = 'absent';

export function scoreGuess(guess, secret) {
  const marks = new Array(WORD_LEN).fill(MARK_ABSENT);
  const rest = secret.split('');
  for (let i = 0; i < WORD_LEN; i += 1) {
    if (guess[i] === secret[i]) {
      marks[i] = MARK_CORRECT;
      rest[i] = null;
    }
  }
  for (let i = 0; i < WORD_LEN; i += 1) {
    if (marks[i] === MARK_CORRECT) continue;
    const at = rest.indexOf(guess[i]);
    if (at !== -1) {
      marks[i] = MARK_PRESENT;
      rest[at] = null;
    }
  }
  return marks;
}

export function createWorld(random) {
  const state = {
    secret: '',
    currentSecret: '',
    guesses: [], // [{ word, marks, shift }] — shift = rotations before that guess; the secret is never stored per-row
    current: '',
    freezeLeft: 1,
    rotations: 0,
    won: false,
    over: false,
    message: '',
    score: 0, // Entry 3: the win score, stored so the big win screen reads it (field only — the formula is unchanged)
  };

  function reset() {
    const pick = Math.floor(random() * WORDS.length) % WORDS.length;
    state.secret = WORDS[pick];
    state.currentSecret = state.secret;
    state.guesses = [];
    state.current = '';
    state.freezeLeft = 1;
    state.rotations = 0;
    state.won = false;
    state.over = false;
    state.message = '';
    state.score = 0;
  }

  function typeLetter(ch) {
    if (state.over || state.current.length >= WORD_LEN) return false;
    if (!/^[A-Z]$/.test(ch)) return false;
    state.current += ch;
    return true;
  }

  function backspace() {
    if (state.over || state.current.length === 0) return false;
    state.current = state.current.slice(0, -1);
    return true;
  }

  /** Spend the Freeze token now: the rotation after the NEXT guess is skipped. Returns false if none left. */
  function useFreeze() {
    if (state.over || state.freezeLeft <= 0) return false;
    state.freezeLeft -= 1;
    state.frozenNext = true;
    return true;
  }

  /**
   * Submit the current 5 letters. Any 5 letters are accepted (see words.js).
   * Returns 'short' | 'won' | 'lost' | 'guessed'.
   */
  function submit() {
    if (state.over) return 'over';
    if (state.current.length < WORD_LEN) return 'short';
    const guess = state.current;
    // Proposal A: feedback is scored against the BASE word, always — the
    // marks a player earns never go stale when the secret rotates.
    const marks = scoreGuess(guess, state.secret);
    // Only the shift count is kept for display — NEVER the secret itself.
    // (Darul P0, 05:47 WIB: an earlier build printed the secret next to each
    // row and a player could win 10/10 on guess 2. The secret stays secret
    // until the game is over.)
    state.guesses.push({ word: guess, marks, shift: state.rotations });
    state.current = '';
    // The win check comes FIRST, before the feedback is even looked at
    // (Endo §13.2 point 3): the winning form usually scores mixed colours
    // against the base, and it must still count as the win.
    if (guess === state.currentSecret) {
      state.won = true;
      state.over = true;
      const score = (MAX_GUESSES + 1 - state.guesses.length) * 100;
      state.score = score;
      state.message = `${state.secret} → ${guess} · Shift ${state.rotations} · in ${state.guesses.length} guesses · Score ${score}`;
      return 'won';
    }
    if (state.guesses.length >= MAX_GUESSES) {
      state.over = true;
      state.message = `Out of guesses! The word was ${state.secret} - its final shifted form was ${state.currentSecret}.`;
      return 'lost';
    }
    if (guess === state.secret) {
      // Five greens against the base, but the base is not the winning form
      // at this shift: the guess is spent, the message explains, and the
      // rotation below still runs as normal.
      state.message = 'Right word — wrong shift! Type the shifted form.';
    } else if (state.frozenNext) {
      state.message = 'FREEZE used - the word stayed still this time!';
    } else {
      state.message = 'The secret ROTATED 1 place!';
    }
    if (state.frozenNext) {
      state.frozenNext = false;
    } else {
      state.currentSecret = rotateLeft(state.currentSecret);
      state.rotations += 1;
    }
    return 'guessed';
  }

  state.frozenNext = false;
  reset();
  return { state, reset, typeLetter, backspace, useFreeze, submit };
}
