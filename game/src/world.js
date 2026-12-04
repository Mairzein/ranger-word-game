// SHIFTWORD rules and state, with no drawing and no browser in it.
//
// The secret word does not sit still: after every guess it ROTATES one place
// to the left (ABCDE -> BCDEA). Feedback for a guess is scored against the
// secret as it stands at that moment, BEFORE that guess's rotation. The
// player holds 1 FREEZE token per game: spending it skips the next rotation.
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
    const targetNow = state.currentSecret;
    const marks = scoreGuess(guess, targetNow);
    // Only the shift count is kept for display — NEVER the secret itself.
    // (Darul P0, 05:47 WIB: an earlier build printed the secret next to each
    // row and a player could win 10/10 on guess 2. The secret stays secret
    // until the game is over.)
    state.guesses.push({ word: guess, marks, shift: state.rotations });
    state.current = '';
    if (guess === targetNow) {
      state.won = true;
      state.over = true;
      state.message = `You got it in ${state.guesses.length}! The word was ${targetNow}.`;
      return 'won';
    }
    if (state.guesses.length >= MAX_GUESSES) {
      state.over = true;
      state.message = `Out of guesses! The word kept shifting - it ended as ${state.currentSecret}.`;
      return 'lost';
    }
    if (state.frozenNext) {
      state.frozenNext = false;
      state.message = 'FREEZE used - the word stayed still this time!';
    } else {
      state.currentSecret = rotateLeft(state.currentSecret);
      state.rotations += 1;
      state.message = 'The secret ROTATED 1 place!';
    }
    return 'guessed';
  }

  state.frozenNext = false;
  reset();
  return { state, reset, typeLetter, backspace, useFreeze, submit };
}
