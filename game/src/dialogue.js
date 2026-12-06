// Dialogue for The Last Light of Wren Island: the line bar, the queue, and
// what the characters remember. Bramble the clockwork cat changes what he
// says after Nora feeds him; Nora's own lines change as the lamp puzzle
// moves forward. Nothing here touches the canvas or the game state except
// through the small state object it is handed.

// One line on screen at a time. `say` replaces the current line.
export function say(state, speaker, text) {
  state.dialogue = { speaker, text, until: state.now + 5200 };
}

// Queue a few lines in order; each shows for a few seconds.
export function sayLines(state, lines) {
  state.dialogueQueue = lines.map(([speaker, text]) => ({ speaker, text }));
  nextLine(state);
}

export function nextLine(state) {
  const line = (state.dialogueQueue || []).shift();
  if (line) say(state, line.speaker, line.text);
  else state.dialogue = null;
}

// Advance the dialogue clock: called every frame from the main loop.
// `say` stamps each line with an absolute expiry (state.now + ms), so the
// clock here compares against now instead of counting down.
export function tickDialogue(state, dtMs) {
  void dtMs;
  if (!state.dialogue) return;
  if (state.now >= state.dialogue.until) nextLine(state);
}

// --- Bramble, the clockwork cat. He remembers whether he has been fed. ---
export function brambleLine(state) {
  if (state.flags.fedCat) {
    return [
      'Bramble',
      'Bramble stretches, brass joints whirring. "Mrrp. The key is yours, keeper. Do not make me regret it."',
    ];
  }
  return [
    'Bramble',
    'Bramble does not move. His brass tail curls around the key. "Mrrp. Fish first, keeper. Fish first."',
  ];
}

// --- Nora's running commentary as the lamp puzzle advances. ---
export function lampProgressLine(state) {
  const f = state.flags;
  if (f.lampLit) return ['Nora', 'It burns! Steady, beautiful light — the ship will see it for miles.'];
  if (f.crankWound && f.lampOiled) {
    return ['Nora', 'Oiled and wound. Now fire — the matches, quick, before dawn.'];
  }
  if (f.lampOiled) return ['Nora', 'The wick drinks the oil. Now the crank — three good turns.'];
  if (f.crankWound) return ['Nora', 'The prisms spin. But the wick is dry as dust — it needs oil first.'];
  return ['Nora', 'The great lamp, dark. Oil for the wick, a wound crank, and then fire.'];
}

export function introLines() {
  return [
    ['Nora', 'One night. One lamp. The supply ship comes at dawn, and the light is dark.'],
    ['Nora', 'Oil the lamp, wind the crank, light the wick — before the sky turns grey.'],
  ];
}

export function winLines() {
  return [
    ['Nora', 'The light catches the waves — the ship turns toward us. Wren Island is saved.'],
  ];
}

export function loseLines() {
  return [
    ['Nora', 'Dawn broke over a dark lamp. The ship turned back... but tonight is not over yet.'],
  ];
}
