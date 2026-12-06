// The game's data: its items, its three scenes, and every hotspot with the lines it says.
// No rules live here — world.js decides what a click does; this file only describes the
// world Nora walks through, so the story can be re-read without touching the logic.

export const ITEMS = {
  matches: { id: 'matches', name: 'Matches', blurb: 'A box of matches, nearly full.' },
  note: { id: 'note', name: "Keeper's Note", blurb: "Bram's note: 'Oil the lamp. Wind the crank. Light it before dawn.'" },
  oilcan: { id: 'oilcan', name: 'Oil Can', blurb: 'A tin oil can, still half full.' },
  key: { id: 'key', name: 'Brass Key', blurb: 'A small brass key, shaped like a tiny anchor.' },
  handle: { id: 'handle', name: 'Crank Handle', blurb: 'The missing crank handle, heavy and cold.' },
};

/** The order items appear in the inventory strip. */
export const ITEM_ORDER = ['matches', 'note', 'oilcan', 'key', 'handle'];

/**
 * A hotspot: { id, x, y, w, h, label, look, walkX, hidden?(flags), take?(itemId) }.
 * walkX is where Nora stands to use it. `hidden` names the flag that must be set before the
 * hotspot exists (the key under the mat, the handle in the drawer).
 */
export const SCENES = {
  cottage: {
    name: "Keeper's Cottage",
    floorY: 548,
    spawnX: 640,
    hotspots: [
      { id: 'fireplace', x: 60, y: 250, w: 200, h: 220, label: 'Fireplace', walkX: 200,
        look: 'The fire is low. Nora banks it every night — but tonight the lamp matters more.' },
      { id: 'shelf', x: 300, y: 210, w: 150, h: 110, label: 'Shelf', walkX: 375,
        look: 'Jars, a compass, and a tin oil can, still half full.' },
      { id: 'oilcan', x: 330, y: 230, w: 60, h: 60, label: 'Oil Can', walkX: 375, take: 'oilcan',
        look: 'A tin oil can, still half full. The lamp will drink it gladly.' },
      { id: 'doormat', x: 560, y: 500, w: 140, h: 44, label: 'Doormat', walkX: 630,
        look: 'A worn mat by the door. Something hard pokes up underneath it…' },
      { id: 'key', x: 600, y: 492, w: 52, h: 40, label: 'Brass Key', walkX: 630, take: 'key', hidden: 'matLifted',
        look: 'A small brass key, shaped like a tiny anchor.' },
      { id: 'drawer', x: 820, y: 330, w: 150, h: 130, label: 'Locked Drawer', walkX: 895,
        look: 'The old sea-chest drawer. Locked tight.' },
      { id: 'handle', x: 850, y: 360, w: 70, h: 50, label: 'Crank Handle', walkX: 895, take: 'handle', hidden: 'drawerOpen',
        look: 'The missing crank handle! Heavy, cold — and exactly what the lamp room needs.' },
      { id: 'cat', x: 990, y: 420, w: 130, h: 90, label: 'Marmalade', walkX: 1055, npc: true,
        look: 'Marmalade, the clockwork cat. Her brass tail ticks softly as she watches Nora.' },
      { id: 'door', x: 1150, y: 260, w: 100, h: 260, label: 'Cliff Path', walkX: 1200, exit: 'cliff',
        look: 'The door to the cliff path. Cold sea air slips under it.' },
    ],
  },
  cliff: {
    name: 'Cliff Path',
    floorY: 556,
    spawnX: 120,
    hotspots: [
      { id: 'pathback', x: 10, y: 300, w: 90, h: 230, label: 'Cottage', walkX: 60, exit: 'cottage',
        look: 'The path back down to the warm cottage.' },
      { id: 'rowboat', x: 150, y: 430, w: 220, h: 110, label: 'Old Rowboat', walkX: 260,
        look: 'A rowboat beached years ago. Its paint is gone, but its shape remembers the sea.' },
      { id: 'tidepool', x: 420, y: 480, w: 180, h: 60, label: 'Tide Pool', walkX: 510,
        look: 'Starfish and moonlight in the pool. Pretty — but the lamp will not light itself.' },
      { id: 'gull', x: 640, y: 180, w: 120, h: 110, label: 'Gull', walkX: 700, npc: true,
        look: 'A gull on the rock, eyeing Nora. "Not tonight, friend. The ship comes first."' },
      { id: 'gate', x: 830, y: 280, w: 140, h: 250, label: 'Rusted Gate', walkX: 900,
        look: 'The gate to the lamp room, rusted shut. Its padlock wants a brass key.' },
      { id: 'lampdoor', x: 1020, y: 240, w: 150, h: 290, label: 'Lamp Room', walkX: 1095, exit: 'lamp', needs: 'gateOpen',
        look: 'The lighthouse door. Behind it, the stairs wind up to the lamp.' },
    ],
  },
  lamp: {
    name: 'Lamp Room',
    floorY: 548,
    spawnX: 200,
    hotspots: [
      { id: 'stairs', x: 10, y: 300, w: 90, h: 230, label: 'Stairs Down', walkX: 60, exit: 'cliff',
        look: 'The spiral stairs wind down to the cliff path.' },
      { id: 'logbook', x: 170, y: 400, w: 130, h: 90, label: 'Logbook', walkX: 235,
        look: "Last entry, in Keeper Bram's hand: 'Storm coming. Keep the light.'" },
      { id: 'crank', x: 380, y: 380, w: 130, h: 150, label: 'Crank', walkX: 445,
        look: 'The winding crank. Without its handle it turns on nothing.' },
      { id: 'lamp', x: 560, y: 130, w: 260, h: 330, label: 'The Great Lamp', walkX: 690,
        look: 'The great lamp, dark and cold. The whole island is waiting on it.' },
      { id: 'lens', x: 850, y: 170, w: 200, h: 260, label: 'Fresnel Lens', walkX: 950,
        look: 'The great lens, salt-hazed. Once lit, it will throw the light for miles.' },
      { id: 'window', x: 1090, y: 150, w: 150, h: 220, label: 'Window', walkX: 1165,
        look: 'Through the glass: the supply ship, small against the dark, steering for the rocks.' },
    ],
  },
};

/** What the cat says. She remembers what Nora has done. */
export function catLine(flags) {
  if (flags.handleTaken) return ['Marmalade', '“Wind it well,” she ticks. “The ship is close. I can hear her engines.”'];
  if (flags.keyTaken) return ['Marmalade', '“Told you,” Marmalade purrs, gears whirring. “The drawer keeps what the lamp needs.”'];
  if (flags.catHinted) return ['Marmalade', '“The mat,” she says again, patient as tide. “Things hide under mats.”'];
  return ['Marmalade', 'Marmalade the clockwork cat stretches. “The mat,” she ticks. “Things hide under mats.”'];
}

/** The objective line shown at the top of the screen. */
export const OBJECTIVE = 'Relight the great lamp before dawn — the supply ship is steering for the rocks.';
