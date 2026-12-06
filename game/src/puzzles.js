// Puzzle logic for The Last Light of Wren Island: what happens when Nora
// clicks a hotspot, with or without an inventory item selected. The chain:
// fish (pantry) -> feed Bramble -> brass key -> unlock lamp room door ->
// oil can (crate, needs the lantern) -> oil the lamp -> wind the crank
// three times -> light it with the matches -> dawn, and the ship is saved.

import { say, sayLines, brambleLine, lampProgressLine } from './dialogue.js';
import { blip } from './audio.js';

function take(state, itemId) {
  if (!state.inventory.includes(itemId)) state.inventory.push(itemId);
}

function drop(state, itemId) {
  state.inventory = state.inventory.filter((id) => id !== itemId);
  if (state.selected === itemId) state.selected = null;
}

export function changeScene(state, sceneId) {
  state.scene = sceneId;
  state.hover = null;
  state.selected = null;
}

// The single entry point for a click on a hotspot. `usedItem` is the id of
// the selected inventory item, or null for a plain click.
export function interact(state, hotspotId, usedItem) {
  const f = state.flags;
  const scene = state.scene;

  if (scene === 'cottage') {
    if (hotspotId === 'pantry') {
      if (!f.tookFish) {
        f.tookFish = true;
        take(state, 'fish');
        blip('take');
        say(state, 'Nora', 'A salt fish, still firm. Bramble will do anything for a salt fish.');
      } else {
        say(state, 'Nora', 'Only hardtack left now. The fish is already in my pocket.');
      }
      return;
    }
    if (hotspotId === 'cupboard') {
      if (!f.tookMatches) {
        f.tookMatches = true;
        take(state, 'matches');
        blip('take');
        say(state, 'Nora', 'Matches, dry as bone. A lamp without fire is just furniture.');
      } else {
        say(state, 'Nora', 'Cups and a chipped teapot. Nothing else I need.');
      }
      return;
    }
    if (hotspotId === 'bramble') {
      if (usedItem === 'fish') {
        drop(state, 'fish');
        f.fedCat = true;
        take(state, 'key');
        blip('feed');
        sayLines(state, [
          ['Bramble', 'Bramble eats, gears purring like a small warm engine. "Mrrp. Worth it."'],
          ['Nora', 'And there is the brass key, under his tail all along. Clever cat.'],
        ]);
      } else if (f.fedCat) {
        say(state, ...brambleLine(state));
      } else {
        say(state, ...brambleLine(state));
      }
      return;
    }
    if (hotspotId === 'door') {
      blip('walk');
      changeScene(state, 'cliff');
      say(state, 'Nora', 'Cold air, salt wind. The lamp room waits at the top of the path.');
      return;
    }
  }

  if (scene === 'cliff') {
    if (hotspotId === 'crate') {
      if (usedItem === 'lantern') {
        if (!f.tookOil) {
          f.tookOil = true;
          take(state, 'oil');
          blip('take');
          say(state, 'Nora', 'There — by lantern light. A can of lamp oil, still half full.');
        } else {
          say(state, 'Nora', 'Empty crate now, and a smell of tar and rain.');
        }
      } else if (!f.tookOil) {
        say(state, 'Nora', 'Too dark inside to see. If only I had a light... my pocket lantern, perhaps.');
      } else {
        say(state, 'Nora', 'Empty crate now, and a smell of tar and rain.');
      }
      return;
    }
    if (hotspotId === 'lampdoor') {
      if (usedItem === 'key' || f.doorUnlocked) {
        if (!f.doorUnlocked) {
          f.doorUnlocked = true;
          drop(state, 'key');
          blip('unlock');
          say(state, 'Nora', 'The brass key turns. The lamp room at last.');
        }
        changeScene(state, 'lamp');
      } else {
        blip('locked');
        say(state, 'Nora', 'Locked tight. The brass key must be somewhere in the cottage.');
      }
      return;
    }
    if (hotspotId === 'gull') {
      if (!f.metGull) {
        f.metGull = true;
        say(state, 'Nora', 'The gull screams once, like a rusty hinge, and goes back to judging me.');
      } else {
        say(state, 'Nora', 'Still judging. Gulls are the worst kind of audience.');
      }
      return;
    }
    if (hotspotId === 'sea') {
      say(state, 'Nora', 'The ship’s riding lights blink out there, patient as a held breath.');
      return;
    }
  }

  if (scene === 'lamp') {
    if (hotspotId === 'lamp') {
      if (usedItem === 'oil' && !f.lampOiled) {
        f.lampOiled = true;
        drop(state, 'oil');
        blip('pour');
        say(state, 'Nora', 'The wick drinks the oil. Now the crank — three good turns.');
        return;
      }
      if (usedItem === 'matches') {
        if (f.lampOiled && f.crankWound) {
          f.lampLit = true;
          blip('light');
          changeScene(state, 'win');
          sayLines(state, [
            ['Nora', 'The light catches the waves — the ship turns toward us. Wren Island is saved.'],
          ]);
        } else if (!f.lampOiled) {
          say(state, 'Nora', 'No good — the wick is dry. Oil first, then fire.');
        } else {
          say(state, 'Nora', 'The prisms are still. Wind the crank first, or the light will not turn.');
        }
        return;
      }
      say(state, ...lampProgressLine(state));
      return;
    }
    if (hotspotId === 'crank') {
      if (f.crankWound) {
        say(state, 'Nora', 'Wound tight and spinning true. No need to force it.');
        return;
      }
      state.crankTurns = (state.crankTurns || 0) + 1;
      blip('crank');
      if (state.crankTurns >= 3) {
        f.crankWound = true;
        say(state, 'Nora', 'Three turns — the prisms spin up, humming like a beehive. Ready for fire.');
      } else if (state.crankTurns === 1) {
        say(state, 'Nora', 'One turn. The crank groans, the prisms shiver. Two more.');
      } else {
        say(state, 'Nora', 'Two turns. Nearly there — one more good pull.');
      }
      return;
    }
    if (hotspotId === 'logbook') {
      say(state, 'Nora', '"If the light ever fails, do not wait for morning. A ship that cannot see the rock will find it."');
      return;
    }
    if (hotspotId === 'lampwindow') {
      say(state, 'Nora', 'From up here the whole island is a dark shape under a darker sky. Dawn is coming.');
      return;
    }
  }

  // A wrong item on a hotspot, or a hotspot with no special handling here:
  // fall back to the hotspot's look line (or a gentle refusal).
  if (usedItem) {
    say(state, 'Nora', 'That will not help here. Think, Nora — oil, crank, fire.');
  }
}
