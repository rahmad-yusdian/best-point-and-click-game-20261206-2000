// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical
// area; the renderer scales it to the window, so no rule below depends on the screen size.
export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Seconds on the clock when a game starts: the supply ship reaches the rocks at dawn. */
export const DAWN_SECONDS = 300;

export const PLAYER = {
  width: 44,
  height: 96,
  walkSpeed: 260,
  arriveDistance: 6,
};

export const LAYOUT = {
  sceneBottom: 580,
  dialogueY: 584,
  dialogueHeight: 64,
  inventoryY: 652,
  inventoryHeight: 64,
  slotSize: 52,
  slotGap: 10,
};

export const PALETTE = {
  night: '#0d1526',
  nightDeep: '#080d18',
  moon: '#f4ead2',
  sea: '#16324a',
  wood: '#6b4a2f',
  woodDark: '#4a3220',
  plaster: '#c9b18c',
  fire: '#ff9a3c',
  fireGlow: '#ffb347',
  lampGlow: '#ffe9a8',
  coat: '#c0392b',
  scarf: '#f2c94c',
  skin: '#f2c9a0',
  hair: '#3a2a1a',
  panel: '#1a2233',
  panelEdge: '#3a4a66',
  text: '#f4ead2',
  muted: '#9aa7bd',
  hotspot: '#ffe9a8',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'wren-island.best';
