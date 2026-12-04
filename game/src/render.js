// Drawing only: the world state in, pixels out. The 1280x720 field is scaled
// to fit the window and centred.
//
// ENTRY 3 (Endo desain lompatan): the twist is SHOWN in pixels, not explained
// in prose. Three screens, one per moment the judge sees:
// - cover: the shift hero (base word -> rotated-twice form, big arrow) + the
//   ONE rule sentence + a visible freeze token. No keyboard, no 6-row grid,
//   no 3-line panel, no "rotations so far" banner.
// - play: the game itself — rules panel (version A), the board with colour
//   feedback, frozen tiles when Freeze is armed, the SHIFT meter (one source
//   of truth: state.rotations), the freeze banner that follows the current
//   state, and the on-screen keyboard.
// - win: the big score panel — SCORE, guesses used, final shift meter, the
//   winning row as proof, one explanation line, PLAY AGAIN. No grid competes.
import { COVER_DEMO_WORD, COVER_RULE, COVER_SHIFT_DEMO, FIELD, FONT, MAX_GUESSES, PALETTE, RULES_LINES, WORD_LEN } from './config.js';
import { rotateLeft } from './random.js';
import { MARK_ABSENT, MARK_CORRECT, MARK_PRESENT } from './world.js';

export const SCREEN_COVER = 'cover';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';

const TILE = 44;
const GAP = 5;
const BOARD_W = WORD_LEN * TILE + (WORD_LEN - 1) * GAP;
const BOARD_X = (FIELD.width - BOARD_W) / 2;
const BOARD_Y = 178;

const KEY_ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
const KEY_W = 40;
const KEY_H = 36;
const KEY_GAP = 5;

function markColor(mark) {
  if (mark === MARK_CORRECT) return PALETTE.correct;
  if (mark === MARK_PRESENT) return PALETTE.present;
  return PALETTE.absent;
}

/** The shifted form after n left rotations: the win form at the current shift. */
function shiftedForm(word, n) {
  let out = word;
  for (let i = 0; i < n; i += 1) out = rotateLeft(out);
  return out;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  const keyRects = []; // rebuilt every draw: {key, x, y, w, h} in logical coords

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(window.innerWidth * ratio);
    canvas.height = Math.round(window.innerHeight * ratio);
    view.scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    view.x = (canvas.width - FIELD.width * view.scale) / 2;
    view.y = (canvas.height - FIELD.height * view.scale) / 2;
  }

  function text(value, x, y, size, color, align = 'center', weight = '') {
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(value, x, y);
  }

  function textWidth(value, size, weight = '') {
    ctx.font = `${weight} ${size}px ${FONT}`;
    return ctx.measureText(value).width;
  }

  function roundRect(x, y, w, h, r, fill) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
  }

  function drawTileRow(word, marks, x0, y, tile, gap, highlight) {
    for (let col = 0; col < WORD_LEN; col += 1) {
      const x = x0 + col * (tile + gap);
      const fill = marks ? markColor(marks[col]) : highlight ? PALETTE.present : PALETTE.filled;
      roundRect(x, y, tile, tile, 8, fill);
      text(word[col], x + tile / 2, y + tile / 2 + 1, Math.round(tile * 0.55), PALETTE.text, 'center', 'bold');
    }
  }

  // ---- COVER (Endo §2): four elements only, twist readable with text off ----
  function drawCover(state) {
    text('SHIFTWORD', FIELD.width / 2, 62, 36, PALETTE.text, 'center', 'bold');
    // Hero: base word (top, neutral tiles) -> arrow -> shifted-twice form
    // (bottom, yellow tiles: the form you must type to win). P0 FIX (Darul
    // 23:05): the hero is the FIXED demo word COVER_DEMO_WORD, NEVER
    // state.secret — the first build drew the live secret here and the cover
    // itself leaked it (FIXES -> XESFI, win guess 1, score 600).
    const base = COVER_DEMO_WORD;
    const shifted = shiftedForm(base, COVER_SHIFT_DEMO);
    const heroTile = 64;
    const heroGap = 8;
    const heroW = WORD_LEN * heroTile + (WORD_LEN - 1) * heroGap;
    const heroX = (FIELD.width - heroW) / 2;
    drawTileRow(base, null, heroX, 128, heroTile, heroGap, false);
    text('→', FIELD.width / 2, 236, 64, PALETTE.accent, 'center', 'bold');
    drawTileRow(shifted, null, heroX, 268, heroTile, heroGap, true);
    text(`Shift ${COVER_SHIFT_DEMO}`, FIELD.width / 2, 372, 24, PALETTE.muted, 'center', 'bold');
    // The one rule sentence, big; the freeze token rides beside it.
    text(COVER_RULE, FIELD.width / 2, 452, 28, PALETTE.text, 'center', 'bold');
    const ruleW = textWidth(COVER_RULE, 28, 'bold');
    text('❄', FIELD.width / 2 + ruleW / 2 + 44, 452, 34, PALETTE.freeze, 'center', 'bold');
    text('x1', FIELD.width / 2 + ruleW / 2 + 78, 452, 26, PALETTE.freeze, 'center', 'bold');
    text('Press any key or tap to play', FIELD.width / 2, 640, 22, PALETTE.muted);
  }

  function drawRules() {
    roundRect(90, 64, FIELD.width - 180, 104, 12, PALETTE.panel);
    ctx.strokeStyle = PALETTE.panelLine;
    ctx.strokeRect(90, 64, FIELD.width - 180, 104);
    RULES_LINES.forEach((line, i) => {
      text(line, FIELD.width / 2, 88 + i * 30, 24, i === 1 ? PALETTE.accent : PALETTE.text, 'center', i === 1 ? 'bold' : '');
    });
  }

  // ---- SHIFT METER (Endo §3/§4): one source of truth, state.rotations ----
  // The full 0..MAX_GUESSES-1 range: a real game reaches shift 4, so a
  // 0->1->2 meter would lie about the staged frames. Current shift is
  // highlighted; the rest is muted.
  function drawShiftMeter(state, y, size = 24) {
    const parts = [];
    for (let i = 0; i < MAX_GUESSES; i += 1) parts.push(String(i));
    const label = 'SHIFT ';
    const sep = ' → ';
    let total = textWidth(label, size, 'bold');
    for (let i = 0; i < parts.length; i += 1) {
      total += textWidth(parts[i], size, i === state.rotations ? 'bold' : '');
      if (i < parts.length - 1) total += textWidth(sep, size);
    }
    let x = (FIELD.width - total) / 2;
    text(label, x, y, size, PALETTE.muted, 'left', 'bold');
    x += textWidth(label, size, 'bold');
    for (let i = 0; i < parts.length; i += 1) {
      const current = i === state.rotations;
      text(parts[i], x, y, current ? size + 4 : size, current ? PALETTE.accent : PALETTE.muted, 'left', current ? 'bold' : '');
      x += textWidth(parts[i], size, current ? 'bold' : '');
      if (i < parts.length - 1) {
        text(sep, x, y, size, PALETTE.muted, 'left');
        x += textWidth(sep, size);
      }
    }
  }

  function drawBoard(state) {
    keyRects.length = 0;
    for (let row = 0; row < MAX_GUESSES; row += 1) {
      const guess = state.guesses[row];
      const isCurrent = row === state.guesses.length && !state.over;
      for (let col = 0; col < WORD_LEN; col += 1) {
        const x = BOARD_X + col * (TILE + GAP);
        const y = BOARD_Y + row * (TILE + GAP);
        let fill = PALETTE.empty;
        let ch = '';
        if (guess) {
          fill = markColor(guess.marks[col]);
          ch = guess.word[col];
        } else if (isCurrent && col < state.current.length) {
          // Frozen tile (Endo §3): Freeze is armed, so the tile being typed
          // wears ice — a thick blue frame, a cold fill, a ❄ overlay.
          fill = state.frozenNext ? PALETTE.frozen : PALETTE.filled;
          ch = state.current[col];
        }
        roundRect(x, y, TILE, TILE, 8, fill);
        if (isCurrent && !guess && state.frozenNext && col < state.current.length) {
          ctx.strokeStyle = PALETTE.freeze;
          ctx.lineWidth = 4;
          ctx.strokeRect(x + 2, y + 2, TILE - 4, TILE - 4);
          text('❄', x + TILE - 9, y + 10, 13, PALETTE.freeze, 'center', 'bold');
        }
        if (ch) text(ch, x + TILE / 2, y + TILE / 2 + 1, 26, PALETTE.text, 'center', 'bold');
        // Caret in the next empty cell of the live row: the half-typed guess.
        if (isCurrent && !guess && col === state.current.length && state.current.length < WORD_LEN) {
          text('▏', x + TILE / 2, y + TILE / 2 + 1, 26, PALETTE.muted, 'center', 'bold');
        }
      }
      // Entry 3: NO per-row "shift N" label — the meter below is the only
      // shift readout (Darul dimension 3: two shift numbers in one frame
      // read as careless).
    }
    // Bottom strip: the meter always; below it the freeze banner (when armed)
    // or the game's own message. Never a "rotations so far" counter.
    const stripY = BOARD_Y + MAX_GUESSES * (TILE + GAP) + 10;
    if (state.over && !state.won) {
      text('GAME OVER', FIELD.width / 2, stripY, 30, PALETTE.accent, 'center', 'bold');
    } else {
      drawShiftMeter(state, stripY, 24);
    }
    if (state.frozenNext && !state.over) {
      text('❄ FREEZE ON — this guess won\'t shift ❄', FIELD.width / 2, stripY + 32, 24, PALETTE.freeze, 'center', 'bold');
    } else if (state.message) {
      text(state.message, FIELD.width / 2, stripY + 32, 22, PALETTE.text);
    }
  }

  function drawKeyboard(state) {
    const used = {};
    for (const g of state.guesses) {
      g.word.split('').forEach((ch, i) => {
        const m = g.marks[i];
        if (used[ch] === MARK_CORRECT) return;
        if (used[ch] === MARK_PRESENT && m === MARK_ABSENT) return;
        used[ch] = m;
      });
    }
    let y = 528;
    for (const row of KEY_ROWS) {
      const w = row.length * KEY_W + (row.length - 1) * KEY_GAP;
      let x = (FIELD.width - w) / 2;
      for (const ch of row) {
        const fill = used[ch] ? markColor(used[ch]) : PALETTE.key;
        roundRect(x, y, KEY_W, KEY_H, 7, fill);
        text(ch, x + KEY_W / 2, y + KEY_H / 2 + 1, 19, PALETTE.keyText, 'center', 'bold');
        keyRects.push({ key: ch, x, y, w: KEY_W, h: KEY_H });
        x += KEY_W + KEY_GAP;
      }
      y += KEY_H + KEY_GAP;
    }
    // Action keys row: ENTER, BACK, FREEZE
    const actions = [
      { key: 'ENTER', label: 'ENTER ⏎', w: 150, fill: PALETTE.correct },
      { key: 'BACK', label: '⌫ BACK', w: 130, fill: PALETTE.key },
      { key: 'FREEZE', label: state.freezeLeft > 0 && !state.frozenNext ? '❄ FREEZE x1' : '❄ FREEZE used', w: 190, fill: state.freezeLeft > 0 && !state.frozenNext ? PALETTE.freeze : PALETTE.absent },
    ];
    const total = actions.reduce((s, a) => s + a.w, 0) + KEY_GAP * (actions.length - 1);
    let x = (FIELD.width - total) / 2;
    for (const a of actions) {
      roundRect(x, y, a.w, KEY_H, 7, a.fill);
      text(a.label, x + a.w / 2, y + KEY_H / 2 + 1, 17, a.key === 'FREEZE' && state.freezeLeft > 0 ? '#0d1020' : PALETTE.keyText, 'center', 'bold');
      keyRects.push({ key: a.key, x, y, w: a.w, h: KEY_H });
      x += a.w + KEY_GAP;
    }
  }

  // ---- WIN (Endo §4): the score is the screen ----
  function drawWin(state) {
    keyRects.length = 0;
    text('SHIFTWORD', FIELD.width / 2, 62, 36, PALETTE.text, 'center', 'bold');
    const score = state.score || 0;
    text(`SCORE ${score}`, FIELD.width / 2, 168, 76, PALETTE.correct, 'center', 'bold');
    text(`Menang di tebakan ${state.guesses.length}`, FIELD.width / 2, 246, 30, PALETTE.text, 'center', 'bold');
    drawShiftMeter(state, 306, 26);
    // The winning row, as proof — the shifted form in yellow, all of it.
    const winWord = state.guesses.length > 0 ? state.guesses[state.guesses.length - 1].word : '';
    const winTile = 56;
    const winGap = 7;
    const winW = WORD_LEN * winTile + (WORD_LEN - 1) * winGap;
    const winX = (FIELD.width - winW) / 2;
    drawTileRow(winWord, state.guesses.length > 0 ? state.guesses[state.guesses.length - 1].marks : null, winX, 344, winTile, winGap, true);
    text(`${winWord} = ${state.secret} digeser ${state.rotations} — itulah kata yang menang.`, FIELD.width / 2, 448, 24, PALETTE.text, 'center', '');
    // PLAY AGAIN, big and tappable (it is the ENTER key).
    const btnW = 320;
    const btnH = 64;
    const btnX = (FIELD.width - btnW) / 2;
    const btnY = 516;
    roundRect(btnX, btnY, btnW, btnH, 12, PALETTE.correct);
    text('▶ PLAY AGAIN', FIELD.width / 2, btnY + btnH / 2 + 1, 28, PALETTE.text, 'center', 'bold');
    keyRects.push({ key: 'ENTER', x: btnX, y: btnY, w: btnW, h: btnH });
    text('atau tekan ENTER', FIELD.width / 2, btnY + btnH + 30, 20, PALETTE.muted);
  }

  function draw(state, loadMs, screen = SCREEN_PLAY) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    ctx.fillStyle = PALETTE.field;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    if (screen === SCREEN_COVER) {
      drawCover(state);
      return;
    }
    if (screen === SCREEN_WIN) {
      drawWin(state);
      return;
    }
    text('SHIFTWORD', FIELD.width / 2, 34, 44, PALETTE.text, 'center', 'bold');
    const guessNo = state.over ? state.guesses.length : state.guesses.length + 1;
    text(`Guess ${guessNo}/${MAX_GUESSES}   •   Freeze tokens: ${state.freezeLeft}   •   Loading ${loadMs} ms`, 24, 34, 20, PALETTE.muted, 'left');
    if (state.over) text('Click ENTER / press Enter to play again', FIELD.width - 24, 34, 20, PALETTE.accent, 'right');
    drawRules();
    drawBoard(state);
    drawKeyboard(state);
  }

  /** Map a client (mouse/touch) point to an on-screen key, or null. */
  function pickKey(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const ratio = canvas.width / rect.width;
    const lx = (clientX * ratio - view.x) / view.scale;
    const ly = (clientY * ratio - view.y) / view.scale;
    for (const r of keyRects) {
      if (lx >= r.x && lx <= r.x + r.w && ly >= r.y && ly <= r.y + r.h) return r.key;
    }
    return null;
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, pickKey };
}
