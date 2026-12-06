// Screenshot staging for The Last Light of Wren Island: `?shot=start`,
// `?shot=play` or `?shot=end` in the page URL sets the game up in a fixed,
// deterministic state so the maker's screenshots show the game at its
// best. `?seed=` is accepted and ignored for layout (all art is fixed),
// kept only so the staging URL matches the shots.json convention.

import { say } from './dialogue.js';

function stageStart(state) {
  state.scene = 'cottage';
  state.inventory = ['letter', 'lantern'];
  state.selected = null;
  state.nora.x = 420;
  state.nora.y = 560;
  state.nora.facing = 1;
  state.dawn = 0.12;
  say(state, 'Nora', 'One night. One lamp. The supply ship comes at dawn, and the light is dark.');
}

function stageCliff(state) {
  state.scene = 'cliff';
  state.inventory = ['letter', 'lantern', 'fish', 'matches', 'key'];
  state.selected = null;
  state.flags = { tookFish: true, tookMatches: true, fedCat: true };
  state.nora.x = 500;
  state.nora.y = 560;
  state.nora.facing = 1;
  state.dawn = 0.38;
  say(state, 'Nora', 'Cold air, salt wind. The lamp room waits at the top of the path.');
}

function stagePlay(state) {
  state.scene = 'lamp';
  state.inventory = ['letter', 'lantern', 'matches', 'key', 'oil'];
  state.selected = null;
  state.flags = {
    tookFish: true,
    tookMatches: true,
    fedCat: true,
    doorUnlocked: true,
    lampOiled: true,
    crankTurns: 3,
    crankWound: true,
    metGull: true,
  };
  state.nora.x = 760;
  state.nora.y = 560;
  state.nora.facing = -1;
  state.dawn = 0.62;
  say(state, 'Nora', 'Oiled and wound. Now fire — the matches, quick, before dawn.');
}

function stageEnd(state) {
  state.scene = 'win';
  state.inventory = ['letter', 'lantern', 'matches'];
  state.selected = null;
  state.flags = {
    tookFish: true,
    tookMatches: true,
    fedCat: true,
    doorUnlocked: true,
    lampOiled: true,
    crankTurns: 3,
    crankWound: true,
    lampLit: true,
    metGull: true,
  };
  state.dawn = 1;
  say(state, 'Nora', 'The light catches the waves — the ship turns toward us. Wren Island is saved.');
}

export function applyShot(state) {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot === 'start') stageStart(state);
  else if (shot === 'cliff') stageCliff(state);
  else if (shot === 'play') stagePlay(state);
  else if (shot === 'end') stageEnd(state);
}
