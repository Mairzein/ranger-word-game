// Screenshot scenes behind ?shot=cover|mid|win (with &seed=N).
// Each scene plays the REAL rules forward from a fresh world with a simple
// deterministic player, so the frame is what a short game really looks like
// and the same seed always gives the same frame. Entry 3 scenes follow
// Endo §2-§4 (the twist is shown, not explained):
// - cover: a fresh world on the cover screen — the shift hero (base word ->
//   rotated-twice form), one rule sentence, a visible freeze token.
// - mid: the real decision — four honest probes with varied colour feedback,
//   Freeze armed (the typed tiles wear ice), the shifted form half-typed:
//   guess 5 of 6, one chance left.
// - win: four probes, then the player types the current shifted form and
//   wins on guess 5 — the big score screen (score 200, shift 4, the real
//   values the game itself reports).
//
// The probes are fixed words from the dictionary, chosen for varied
// feedback against the base word — NOT the neighbour pattern (it degenerates
// to the same word three times once the secret has rotated out of the list).

const PROBES = ['FLAGS', 'AFTER', 'DANCE', 'BASIS'];

function typeWord(world, word) {
  for (const ch of word) world.typeLetter(ch);
  return world.submit();
}

export function stageShot(name, world) {
  world.reset();
  if (name === 'cover') {
    return { screen: 'cover' };
  }
  if (name === 'mid') {
    for (const probe of PROBES) typeWord(world, probe);
    world.useFreeze();
    // Half-type the current shifted form: 3 of 5 letters in, cursor on the 4th.
    const form = world.state.currentSecret;
    world.typeLetter(form[0]);
    world.typeLetter(form[1]);
    world.typeLetter(form[2]);
    return { screen: 'play' };
  }
  if (name === 'win') {
    for (const probe of PROBES) typeWord(world, probe);
    if (!world.state.over) typeWord(world, world.state.currentSecret);
    return { screen: 'win' };
  }
  return { screen: 'play' };
}
