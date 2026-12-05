// SHIFTWORD Entry 4 — canvas renderer (Cabang C strip).
// EVERY frame is a gameplay frame: the play screen opens directly on the
// grid + keyboard + message — there is no cover screen and no title card.
// The twist is shown in pixels: after a guess is submitted, the row visibly
// slides left (first tile wrapping to the end) while the SHIFT meter moves —
// rotation in progress, readable in 1 second without reading any text.
// Win evidence is green-dominant: the secret, revealed after winning, in
// five green tiles. One language (English) in every string on screen.
import {
  FREEZE_LINE,
  FREEZE_ON_LINE,
  KEYBOARD_ROWS,
  LOSE_TITLE,
  MAX_GUESSES,
  PALETTE,
  RULE_LINE,
  SHIFT_MAX,
  TILE,
  TILE_GAP,
  VIEW_H,
  VIEW_W,
  WIN_TITLE,
  WORD_LEN,
} from './config.js';

const GRID_COLS = WORD_LEN;
const GRID_ROWS = MAX_GUESSES;
const GRID_TILE = 40;
const GRID_GAP = 5;
const GRID_W = GRID_COLS * GRID_TILE + (GRID_COLS - 1) * GRID_GAP;
const GRID_X0 = Math.round((VIEW_W - GRID_W) / 2);
const GRID_Y0 = 96;
const ROW_H = GRID_TILE + GRID_GAP;

// One layout for drawing AND for click hit-testing (input.js imports this).
// `again` is only present once the game is over.
export function computeLayout(state) {
  const kbW = 620;
  const kbX0 = Math.round((VIEW_W - kbW) / 2);
  const kbY0 = 384;
  const keyH = 28;
  const keyGap = 5;
  const keys = KEYBOARD_ROWS.map((row, ri) => {
    const labels = row.split('');
    if (ri === 2) labels.unshift('ENTER');
    if (ri === 2) labels.push('\u232b');
    const w = (kbW - (labels.length - 1) * keyGap) / labels.length;
    return labels.map((label, i) => ({
      label,
      x: kbX0 + i * (w + keyGap),
      y: kbY0 + ri * (keyH + keyGap),
      w,
      h: keyH,
    }));
  });
  const layout = {
    grid: { x0: GRID_X0, y0: GRID_Y0, tile: GRID_TILE, gap: GRID_GAP },
    keys,
    freeze: { x: 628, y: 8, w: 124, h: 30 },
    again: null,
  };
  if (state && (state.status === 'won' || state.status === 'lost')) {
    layout.again = { x: VIEW_W / 2 - 90, y: 398, w: 180, h: 40 };
  }
  return layout;
}

function tileXY(row, col) {
  return {
    x: GRID_X0 + col * (GRID_TILE + GRID_GAP),
    y: GRID_Y0 + row * ROW_H,
  };
}

function drawTile(ctx, x, y, size, letter, fill, border, textColor) {
  ctx.fillStyle = fill;
  ctx.strokeStyle = border;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.rect(x, y, size, size);
  ctx.fill();
  ctx.stroke();
  if (letter) {
    ctx.fillStyle = textColor;
    ctx.font = `bold ${Math.round(size * 0.55)}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(letter, x + size / 2, y + size / 2 + 1);
  }
}

// The SHIFT meter: one source of truth (state.rotations). Nodes 0..5;
// passed nodes green, the current node amber and larger, future nodes hollow.
function drawMeter(ctx, state) {
  const label = 'SHIFT';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  const labelX = VIEW_W / 2 - 118;
  ctx.fillText(label, labelX, 80);
  const x0 = VIEW_W / 2 - 104;
  const step = 40;
  ctx.strokeStyle = PALETTE.meterTrack;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x0, 80);
  ctx.lineTo(x0 + step * SHIFT_MAX, 80);
  ctx.stroke();
  for (let i = 0; i <= SHIFT_MAX; i++) {
    const cx = x0 + step * i;
    const isNow = i === state.rotations;
    const isDone = i < state.rotations;
    ctx.beginPath();
    ctx.arc(cx, 80, isNow ? 11 : 8, 0, Math.PI * 2);
    ctx.fillStyle = isNow ? PALETTE.meterNow : isDone ? PALETTE.meterDone : PALETTE.bg;
    ctx.fill();
    ctx.strokeStyle = isNow ? PALETTE.meterNow : isDone ? PALETTE.meterDone : PALETTE.tileBorder;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = isNow || isDone ? '#ffffff' : PALETTE.muted;
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(i), cx, 80);
  }
}

function drawGrid(ctx, state) {
  for (let r = 0; r < GRID_ROWS; r++) {
    const submitted = r < state.guesses.length;
    const active = r === state.guesses.length && state.status === 'playing';
    for (let c = 0; c < GRID_COLS; c++) {
      const { x, y } = tileXY(r, c);
      if (submitted) {
        const mark = state.marks[r][c];
        const fill =
          mark === 'green' ? PALETTE.green : mark === 'yellow' ? PALETTE.yellow : PALETTE.gray;
        drawTile(ctx, x, y, GRID_TILE, state.guesses[r][c].toUpperCase(), fill, fill, '#ffffff');
      } else if (active && c < state.current.length) {
        // Active row: typed letters, plain tiles. Frozen while FREEZE is armed.
        const frozen = state.freezeArmed;
        drawTile(
          ctx,
          x,
          y,
          GRID_TILE,
          state.current[c].toUpperCase(),
          frozen ? PALETTE.frozenTint : PALETTE.tileEmpty,
          frozen ? PALETTE.frozenFrame : PALETTE.tileBorder,
          PALETTE.ink,
        );
        if (frozen && c === 0) {
          ctx.fillStyle = PALETTE.frozenFrame;
          ctx.font = 'bold 15px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('\u2744', x + GRID_TILE - 8, y + 9);
        }
      } else {
        drawTile(ctx, x, y, GRID_TILE, '', PALETTE.tileEmpty, PALETTE.tileBorder, PALETTE.ink);
      }
    }
  }
  // Rotation flash: the just-submitted row slides left, first tile wrapping
  // to the end, with a curved arrow — the twist, happening in the frame.
  const flash = state.flash;
  if (flash && flash.t < 1 && !flash.frozen) {
    const row = flash.row;
    const p = flash.t;
    const step = GRID_TILE + GRID_GAP;
    const { y } = tileXY(row, 0);
    ctx.save();
    ctx.globalAlpha = 0.9;
    ctx.strokeStyle = PALETTE.meterNow;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(GRID_X0 + GRID_W + 16, y + GRID_TILE / 2, 11, -0.4, Math.PI * 1.15);
    ctx.stroke();
    ctx.fillStyle = PALETTE.meterNow;
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('\u21bb', GRID_X0 + GRID_W + 16, y + GRID_TILE / 2);
    ctx.restore();
    // Slide the row's tiles left by one step * progress; the wrapped first
    // tile ghosts in from the right.
    for (let c = 0; c < GRID_COLS; c++) {
      const { x } = tileXY(row, c);
      const mark = state.marks[row][c];
      const fill =
        mark === 'green' ? PALETTE.green : mark === 'yellow' ? PALETTE.yellow : PALETTE.gray;
      const dx = -step * p;
      drawTile(ctx, x + dx, y, GRID_TILE, state.guesses[row][c].toUpperCase(), fill, fill, '#ffffff');
    }
    const first = state.guesses[row][0].toUpperCase();
    const mark0 = state.marks[row][0];
    const fill0 =
      mark0 === 'green' ? PALETTE.green : mark0 === 'yellow' ? PALETTE.yellow : PALETTE.gray;
    ctx.save();
    ctx.globalAlpha = Math.max(0, p - 0.15);
    // The wrapped first tile slides in from off-grid right (one step past
    // the last slot) and settles into the last slot as p reaches 1.
    const gx = GRID_X0 + (GRID_COLS - p) * step;
    drawTile(ctx, gx, y, GRID_TILE, first, fill0, fill0, '#ffffff');
    ctx.restore();
  }
  if (flash && flash.t < 1 && flash.frozen) {
    // Frozen submit: the row holds still, framed in ice — no rotation.
    const row = flash.row;
    const { y } = tileXY(row, 0);
    ctx.save();
    ctx.strokeStyle = PALETTE.frozenFrame;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.rect(GRID_X0 - 4, y - 4, GRID_W + 8, GRID_TILE + 8);
    ctx.stroke();
    ctx.fillStyle = PALETTE.frozenFrame;
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('\u2744 HELD', GRID_X0 + GRID_W + 10, y + GRID_TILE / 2);
    ctx.restore();
  }
}

function keyMark(state, letter) {
  let best = '';
  const rank = { gray: 1, yellow: 2, green: 3 };
  for (let r = 0; r < state.guesses.length; r++) {
    for (let c = 0; c < WORD_LEN; c++) {
      if (state.guesses[r][c] === letter) {
        const m = state.marks[r][c];
        if (!best || rank[m] > rank[best]) best = m;
      }
    }
  }
  return best;
}

function drawKeyboard(ctx, state) {
  const L = computeLayout(state);
  for (const row of L.keys) {
    for (const k of row) {
      let fill = PALETTE.keyBg;
      let ink = PALETTE.keyInk;
      if (k.label.length === 1 && k.label >= 'A' && k.label <= 'Z') {
        const mark = keyMark(state, k.label.toLowerCase());
        if (mark === 'green') {
          fill = PALETTE.green;
          ink = '#ffffff';
        } else if (mark === 'yellow') {
          fill = PALETTE.yellow;
          ink = '#ffffff';
        } else if (mark === 'gray') {
          fill = PALETTE.gray;
          ink = '#ffffff';
        }
      }
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.rect(k.x, k.y, k.w, k.h);
      ctx.fill();
      ctx.fillStyle = ink;
      ctx.font = `bold ${k.label === 'ENTER' ? 11 : 14}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(k.label, k.x + k.w / 2, k.y + k.h / 2 + 1);
    }
  }
}

function drawFreezeButton(ctx, state) {
  const L = computeLayout(state);
  const b = L.freeze;
  const armed = state.freezeArmed;
  const spent = state.freezeTokens <= 0;
  ctx.fillStyle = armed ? PALETTE.frozenFrame : spent ? PALETTE.tileBorder : PALETTE.ink;
  ctx.beginPath();
  ctx.rect(b.x, b.y, b.w, b.h);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const label = armed ? '\u2744 ARMED' : spent ? '\u2744 USED' : `\u2744 FREEZE \u00d7${state.freezeTokens}`;
  ctx.fillText(label, b.x + b.w / 2, b.y + b.h / 2 + 1);
}

function drawWinPanel(ctx, state) {
  // Dim the board, then the win evidence: the secret in FIVE GREEN tiles —
  // green-dominant, readable as a win by Wordle eyes. The mixed-colour
  // winning guess stays in the grid history; it is not the centrepiece.
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.82)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.restore();
  const panelW = 460;
  const panelH = 236;
  const px = (VIEW_W - panelW) / 2;
  const py = 108;
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = PALETTE.winGreen;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.rect(px, py, panelW, panelH);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.winGreen;
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const n = state.guesses.length;
  ctx.fillText(`${WIN_TITLE} in ${n} ${n === 1 ? 'guess' : 'guesses'}`, VIEW_W / 2, py + 34);
  // Secret in green tiles.
  const size = 44;
  const gap = 6;
  const totalW = WORD_LEN * size + (WORD_LEN - 1) * gap;
  const x0 = VIEW_W / 2 - totalW / 2;
  const y0 = py + 62;
  for (let c = 0; c < WORD_LEN; c++) {
    drawTile(ctx, x0 + c * (size + gap), y0, size, state.secret[c].toUpperCase(), PALETTE.green, PALETTE.green, '#ffffff');
  }
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText(`Score ${state.score}`, VIEW_W / 2, py + 148);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText(state.message, VIEW_W / 2, py + 178);
  const L = computeLayout(state);
  const b = L.again;
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.rect(b.x, b.y, b.w, b.h);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText('PLAY AGAIN', b.x + b.w / 2, b.y + b.h / 2 + 1);
}

function drawLosePanel(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.82)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.restore();
  const panelW = 460;
  const panelH = 236;
  const px = (VIEW_W - panelW) / 2;
  const py = 108;
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = PALETTE.muted;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.rect(px, py, panelW, panelH);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(LOSE_TITLE, VIEW_W / 2, py + 34);
  const size = 44;
  const gap = 6;
  const totalW = WORD_LEN * size + (WORD_LEN - 1) * gap;
  const x0 = VIEW_W / 2 - totalW / 2;
  const y0 = py + 62;
  for (let c = 0; c < WORD_LEN; c++) {
    drawTile(ctx, x0 + c * (size + gap), y0, size, state.secret[c].toUpperCase(), PALETTE.gray, PALETTE.gray, '#ffffff');
  }
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText('Score 0', VIEW_W / 2, py + 148);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText(state.message, VIEW_W / 2, py + 178);
  const L = computeLayout(state);
  const b = L.again;
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.rect(b.x, b.y, b.w, b.h);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText('PLAY AGAIN', b.x + b.w / 2, b.y + b.h / 2 + 1);
}

export function drawGame(ctx, state) {
  ctx.fillStyle = PALETTE.bg;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Title + one rule line + shift meter: the whole rules surface, in play.
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SHIFTWORD', VIEW_W / 2, 26);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText(RULE_LINE, VIEW_W / 2, 54);
  drawMeter(ctx, state);
  drawFreezeButton(ctx, state);
  drawGrid(ctx, state);
  // Message line under the grid.
  ctx.fillStyle = state.message.startsWith('Right word') ? PALETTE.danger : PALETTE.muted;
  ctx.font = '15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const line = state.freezeArmed ? FREEZE_ON_LINE : state.message || FREEZE_LINE;
  ctx.fillText(line, VIEW_W / 2, 372);
  drawKeyboard(ctx, state);
  if (state.status === 'won') drawWinPanel(ctx, state);
  if (state.status === 'lost') drawLosePanel(ctx, state);
}
