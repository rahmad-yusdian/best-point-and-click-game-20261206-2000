// Scene data for The Last Light of Wren Island: rooms, hotspots and items.
// This file holds data only — no drawing and no game logic. Coordinates are
// in the 1280x800 canvas space. The scene area is y 0..640; the dialogue
// bar sits at y 648..724 and the inventory strip at y 732..792.

export const CANVAS_W = 1280;
export const CANVAS_H = 800;

// Items the player can carry. `icon` names the little drawing render.js
// paints for the item in the inventory strip.
export const ITEMS = {
  letter: { id: 'letter', name: "Harbormaster's letter", icon: 'letter' },
  lantern: { id: 'lantern', name: 'Pocket lantern', icon: 'lantern' },
  fish: { id: 'fish', name: 'Salt fish', icon: 'fish' },
  matches: { id: 'matches', name: 'Box of matches', icon: 'matches' },
  key: { id: 'key', name: 'Brass key', icon: 'key' },
  oil: { id: 'oil', name: 'Can of lamp oil', icon: 'oil' },
};

export const STARTING_INVENTORY = ['letter', 'lantern'];

export const SCENES = {
  cottage: {
    name: "The Keeper's Cottage",
    mood: 'warm',
    hotspots: [
      {
        id: 'pantry', x: 90, y: 180, w: 150, h: 220, label: 'Pantry',
        look: 'Salt fish, hardtack, and a jar of pickled gull eggs. Bramble would sell his soul for the fish.',
      },
      {
        id: 'cupboard', x: 1040, y: 150, w: 160, h: 200, label: 'Cupboard',
        look: 'Cups, a chipped teapot, and a box of matches, dry as bone. Matches — for the lamp, later.',
      },
      {
        id: 'bramble', x: 560, y: 470, w: 190, h: 110, label: 'Bramble, the clockwork cat',
        look: 'Bramble, my clockwork cat, asleep on the brass key. He only moves for fish. He always has.',
      },
      {
        id: 'door', x: 880, y: 220, w: 130, h: 320, label: 'Door to the cliff path',
        look: 'The cliff path, and the lamp room beyond it. The ship comes at dawn — I should hurry.',
      },
      {
        id: 'window', x: 300, y: 120, w: 200, h: 150, label: 'Window',
        look: 'Out on the black water, the supply ship waits for a light that is not lit yet.',
      },
    ],
  },
  cliff: {
    name: 'The Cliff Path',
    mood: 'dusk',
    hotspots: [
      {
        id: 'crate', x: 180, y: 430, w: 190, h: 140, label: 'Supply crate',
        look: 'A supply crate, its lid half nailed down. Something sloshes inside — oil, I hope.',
      },
      {
        id: 'lampdoor', x: 980, y: 180, w: 150, h: 360, label: 'Lamp room door',
        look: 'The lamp room door, locked. The old keeper keeps the brass key in the cottage — or the cat does.',
      },
      {
        id: 'gull', x: 620, y: 130, w: 140, h: 90, label: 'A grey gull',
        look: 'A grey gull, watching me like a tax collector. It knows something is wrong tonight.',
      },
      {
        id: 'signpost', x: 60, y: 300, w: 110, h: 180, label: 'Weathered signpost',
        look: '"WREN LIGHT — 40 STEPS". Somebody scratched underneath: "mind the edge".',
      },
      {
        id: 'sea', x: 700, y: 60, w: 180, h: 110, label: 'The dark sea',
        look: 'The ship’s riding lights blink out there, patient as a held breath.',
      },
    ],
  },
  lamp: {
    name: 'The Lamp Room',
    mood: 'lamp',
    hotspots: [
      {
        id: 'lamp', x: 540, y: 120, w: 220, h: 300, label: 'The great lamp',
        look: 'The great lamp: a brass giant with a dry wick. It needs oil, then a wound crank, then fire.',
      },
      {
        id: 'crank', x: 880, y: 420, w: 150, h: 130, label: 'The winding crank',
        look: 'The winding crank. Three good turns should spin the prisms up to speed.',
      },
      {
        id: 'logbook', x: 150, y: 480, w: 180, h: 110, label: "The keeper's logbook",
        look: '"If the light ever fails, do not wait for morning. A ship that cannot see the rock will find it."',
      },
      {
        id: 'lampwindow', x: 150, y: 120, w: 220, h: 170, label: 'Lamp room window',
        look: 'From up here the whole island is a dark shape under a darker sky. Dawn is coming.',
      },
    ],
  },
};
