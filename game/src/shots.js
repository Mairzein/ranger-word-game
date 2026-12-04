// Screenshot scenes behind ?shot=start|play|end (with &seed=N).
// Each scene plays the REAL rules forward from a fresh world with a simple
// deterministic player, so the frame is what a short game really looks like
// and the same seed always gives the same frame:
// - start: the board before any guess, rules panel visible (the cover).
// - play: two guesses in, feedback colours showing, the secret has rotated,
//   and the Freeze token is armed for the next guess.
// - end: the player keeps guessing the (rotating) secret's neighbours until
//   the game is won or the 6 guesses run out; the end banner is on screen.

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
  if (name === 'play') {
    typeWord(world, neighbourWord(world));
    typeWord(world, neighbourWord(world));
    world.useFreeze();
    // Half-type the third guess so the board shows live input too.
    const third = neighbourWord(world);
    world.typeLetter(third[0]);
    world.typeLetter(third[1]);
    world.typeLetter(third[2]);
    return { screen: 'play' };
  }
  if (name === 'end') {
    // Chase the rotating secret: guess its neighbour each time; if a guess
    // ever lands, stop there (a win); otherwise the 6 guesses run out.
    for (let i = 0; i < 6 && !world.state.over; i += 1) {
      typeWord(world, neighbourWord(world));
    }
    if (!world.state.over) {
      // Neighbour guesses never win by construction unless a rotation made
      // one equal; force a clean ending by guessing the secret itself.
      typeWord(world, world.state.currentSecret);
    }
    return { screen: 'play' };
  }
  return { screen: 'play' };
}
