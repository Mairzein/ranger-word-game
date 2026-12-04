// Screenshot scenes behind ?shot=start|play|end (with &seed=N).
// Each scene plays the REAL rules forward from a fresh world with a simple
// deterministic player, so the frame is what a short game really looks like
// and the same seed always gives the same frame. Entry 2 scenes follow
// Endo §13.3 (the panel changed, so every shot is re-staged):
// - start (cover): the version-A rules panel readable in full + one guess
//   already scored in colour against the base word.
// - play: the SHIFT moment — one guess in, the indicator reads Shift: 1,
//   the Freeze token armed, and the second guess half-typed.
// - end: the WIN frame — the player types the shifted form and the banner
//   message shows "BASE → SHIFTED · Shift N · in K guesses · Score S".

import { WORDS } from './words.js';

function typeWord(world, word) {
  for (const ch of word) world.typeLetter(ch);
  return world.submit();
}

/** A guess that is deliberately not the secret: the next word in the list. */
function neighbourWord(world) {
  const at = WORDS.indexOf(world.state.currentSecret);
  return WORDS[(at + 1) % WORDS.length];
}

export function stageShot(name, world) {
  world.reset();
  if (name === 'start') {
    typeWord(world, neighbourWord(world));
    return { screen: 'play' };
  }
  if (name === 'play') {
    typeWord(world, neighbourWord(world));
    world.useFreeze();
    // Half-type the second guess so the board shows live input too.
    const second = neighbourWord(world);
    world.typeLetter(second[0]);
    world.typeLetter(second[1]);
    world.typeLetter(second[2]);
    return { screen: 'play' };
  }
  if (name === 'end') {
    // Two honest probes against the base word, then the player — who by now
    // knows the base — types its current shifted form and wins. The win
    // message on screen is the game's own: base → form, Shift, Score.
    typeWord(world, neighbourWord(world));
    typeWord(world, neighbourWord(world));
    if (!world.state.over) typeWord(world, world.state.currentSecret);
    return { screen: 'play' };
  }
  return { screen: 'play' };
}
