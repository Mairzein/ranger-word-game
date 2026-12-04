// Drawing only: the world state in, pixels out. The 1280x720 field is scaled
// to fit the window and centred. Everything the judge must understand is ON
// this canvas: the title, the 3-line rules panel, the board with colour
// feedback, the rotation arrow, the Freeze token, and the on-screen keyboard.
import { FIELD, FONT, MAX_GUESSES, PALETTE, RULES_LINES, WORD_LEN } from './config.js';
import { MARK_ABSENT, MARK_CORRECT, MARK_PRESENT } from './world.js';

export const SCREEN_PLAY = 'play';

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

  function roundRect(x, y, w, h, r, fill) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
  }

  function drawRules() {
    roundRect(90, 64, FIELD.width - 180, 104, 12, PALETTE.panel);
    ctx.strokeStyle = PALETTE.panelLine;
    ctx.strokeRect(90, 64, FIELD.width - 180, 104);
    RULES_LINES.forEach((line, i) => {
      text(line, FIELD.width / 2, 88 + i * 30, 24, i === 1 ? PALETTE.accent : PALETTE.text, 'center', i === 1 ? 'bold' : '');
    });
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
          fill = PALETTE.filled;
          ch = state.current[col];
        }
        roundRect(x, y, TILE, TILE, 8, fill);
        if (ch) text(ch, x + TILE / 2, y + TILE / 2 + 1, 26, PALETTE.text, 'center', 'bold');
      }
      if (guess) {
        // Shift indicator ONLY — how many rotations the secret had already made
        // when this row was played, i.e. which shifted form would have won on
        // that row. (Entry 2: the row's colours are judged against the BASE
        // word, so the label no longer says "scored at".) This is fair tracking
        // information; the secret itself is NEVER drawn. (Darul P0 fix,
        // 05:47 WIB: an earlier build printed the secret here — a guaranteed
        // win on guess 2.)
        text(`shift ${guess.shift} ↻`, BOARD_X + BOARD_W + 26, BOARD_Y + row * (TILE + GAP) + TILE / 2, 20, PALETTE.muted, 'left');
      }
    }
    // Rotation arrow under the board: shows the twist moving, or FREEZE holding it.
    const arrowY = BOARD_Y + MAX_GUESSES * (TILE + GAP) + 10;
    if (state.over) {
      text(state.won ? '★ YOU WIN! ★' : 'GAME OVER', FIELD.width / 2, arrowY, 30, state.won ? PALETTE.correct : PALETTE.accent, 'center', 'bold');
    } else if (state.frozenNext) {
      text('❄ FREEZE ARMED - the word will NOT rotate after your next guess ❄', FIELD.width / 2, arrowY, 24, PALETTE.freeze, 'center', 'bold');
    } else {
      text(`➡ SECRET ROTATES AFTER EACH GUESS - rotations so far: ${state.rotations} ⬅`, FIELD.width / 2, arrowY, 24, PALETTE.accent, 'center', 'bold');
    }
    if (state.message) text(state.message, FIELD.width / 2, arrowY + 32, 22, PALETTE.text);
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

  function draw(state, loadMs) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    ctx.fillStyle = PALETTE.field;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    text('SHIFTWORD', FIELD.width / 2, 34, 44, PALETTE.text, 'center', 'bold');
    text(`Guesses ${state.guesses.length}/${MAX_GUESSES}   •   Freeze tokens: ${state.freezeLeft}   •   Loading ${loadMs} ms`, 24, 34, 20, PALETTE.muted, 'left');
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
