// SHIFTWORD Entry 4 — STRIP (Cabang C). Configuration, written fresh in this session.
// Every frame is a gameplay frame: no cover screen, no title card.
// One language: English, 100%. One source of truth for the shift: state.rotations.
export const WORD_LEN = 5;
export const MAX_GUESSES = 6;
export const SEED = 20261204;
// Highest shift the meter ever shows: after five submitted guesses the
// sixth is typed at shift 5. Single source for the meter's node count.
export const SHIFT_MAX = 5;

// Canvas playfield (internal resolution; CSS scales it to the window).
export const VIEW_W = 768;
export const VIEW_H = 480;
export const TILE = 44;
export const TILE_GAP = 6;

// Rotation flash: after a guess is submitted the row visibly slides left,
// the first tile wrapping to the end. This is the twist, shown in pixels.
export const ROTATION_FLASH_MS = 650;

// Palette: Wordle-like, light board. Green = right spot, yellow = in word,
// gray = not in the word. Frozen tiles get an ice-blue frame + snowflake.
export const PALETTE = {
  bg: '#ffffff',
  ink: '#121213',
  muted: '#787c7e',
  tileBorder: '#d3d6da',
  tileEmpty: '#ffffff',
  green: '#6aaa64',
  greenDark: '#538d4e',
  yellow: '#c9b458',
  gray: '#787c7e',
  keyBg: '#d3d6da',
  keyInk: '#121213',
  meterTrack: '#e3e5e8',
  meterNow: '#e8a33d',
  meterDone: '#6aaa64',
  frozenFrame: '#5aa9e6',
  frozenTint: '#dcefff',
  winGreen: '#538d4e',
  danger: '#c0392b',
};

export const KEYBOARD_ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];

// One rule line, always visible in the play screen (English only).
export const RULE_LINE = 'Each guess shifts the secret. Type the shifted form to win.';
// Freeze panel line (kept from Entry 2, approved wording).
export const FREEZE_LINE =
  '\u2744 FREEZE: press 0 or tap FREEZE, once. Green = right spot \u00b7 Yellow = in word \u00b7 Gray = no.';
export const FREEZE_ON_LINE = 'FREEZE ON \u2014 this guess won\u2019t shift.';
export const WRONG_SHIFT_LINE = 'Right word \u2014 wrong shift! Type the shifted form.';
export const NOT_IN_LIST_LINE = 'Not in word list.';
export const WIN_TITLE = 'SOLVED';
export const LOSE_TITLE = 'OUT OF GUESSES';
