// SHIFTWORD — every tuning number and colour in one place.
// Fixed 1280x720 logical field; the renderer scales it, so no rule depends on screen size.

export const FIELD = { width: 1280, height: 720 };

export const WORD_LEN = 5;
export const MAX_GUESSES = 6;
/** The fixed seed for Entry 1: the same secret word every load (deterministic for graders). */
export const SEED = 20261204;

export const PALETTE = {
  backdrop: '#0d1020',
  field: '#171b31',
  panel: '#232946',
  panelLine: '#3a4066',
  text: '#f4f1de',
  muted: '#9aa0b8',
  empty: '#2c3153',
  filled: '#454b78',
  correct: '#2a9d5c',
  present: '#e0a100',
  absent: '#4a4e69',
  accent: '#ee6c4d',
  freeze: '#6ec6e8',
  frozen: '#2e5a7a',
  key: '#3d4266',
  keyText: '#f4f1de',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/**
 * The 3-line how-to-play panel, drawn ON the game screen at all times (judge criteria 1).
 * Entry 2 (Proposal A, Endo §13.2 point 4): the panel text is version A, verbatim —
 * colours judge the original word, but the win needs the shifted form.
 */
export const RULES_LINES = [
  'Guess the 5-letter word in 6 tries. Type + ENTER.',
  'Colors always judge the ORIGINAL word — but to WIN, type the SHIFTED form ↻!',
  '❄ FREEZE: press 0 or tap FREEZE, once. Green = right spot · Yellow = in word · Gray = no.',
];

/**
 * Entry 3 cover (Endo §2): the ONE rule sentence on the cover, big. The
 * "colors judge ORIGINAL" line stays in the in-play panel above, never on
 * the cover — the cover shows the twist, it does not explain it in prose.
 */
export const COVER_RULE = 'Tebak kata 5 huruf — tiap tebakan menggeser kata. FREEZE membekukannya.';

/** The shift the cover hero demonstrates: base word -> rotated twice. */
export const COVER_SHIFT_DEMO = 2;

/**
 * P0 FIX (Darul gate 23:05 WIB, 2026-12-04): the cover hero MUST use this
 * FIXED demo word and NEVER state.secret. The first build computed the hero
 * from the live secret, so the cover itself printed FIXES -> XESFI and a
 * player could read it and win on guess 1 (score 600, 3/3 seeds) — the same
 * P0 class Darul caught in E1 ("was: FIXES", 05:47 WIB). The secret stays
 * secret until the win/loss screen reveals it.
 */
export const COVER_DEMO_WORD = 'PLACE';
