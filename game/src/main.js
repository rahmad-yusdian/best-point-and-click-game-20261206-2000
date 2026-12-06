// Boot and game loop for The Last Light of Wren Island. Owns the game
// state, the animation frame loop, the dawn timer, and the walk-then-use
// flow: a click sends Nora walking to a hotspot, and the puzzle logic fires
// when she arrives.

import { STARTING_INVENTORY } from './scenes.js';
import { draw } from './render.js';
import { attachInput, stepWalk } from './input.js';
import { interact } from './puzzles.js';
import { sayLines, tickDialogue, introLines, loseLines } from './dialogue.js';
import { applyShot } from './shots.js';
import { setMuted, isMuted, blip } from './audio.js';

const DAWN_MS = 8 * 60 * 1000; // Eight minutes of night before dawn breaks.
const SCENE_ENTRY_X = { cottage: 420, cliff: 200, lamp: 640 };

function freshState() {
  return {
    scene: 'title',
    inventory: [...STARTING_INVENTORY],
    selected: null,
    flags: {},
    dialogue: null,
    dialogueQueue: [],
    dawn: 0,
    dawnMs: 0,
    crankTurns: 0,
    hover: null,
    mouse: { x: 0, y: 0 },
    nora: { x: 640, y: 560, tx: 640, ty: 560, walking: false, facing: 1, bob: 0 },
    pending: null,
    paused: false,
    muted: false,
    now: 0,
    _prevScene: 'title',
  };
}

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const state = freshState();

// A `?shot=` URL stages a fixed scene for screenshots; otherwise the
// title screen waits for a click.
applyShot(state);
state._prevScene = state.scene;

function startGame() {
  const kept = freshState();
  Object.assign(state, kept);
  state.scene = 'cottage';
  state._prevScene = 'cottage';
  blip('walk');
  sayLines(state, introLines());
}

function onOverlayClick() {
  if (state.scene === 'title') {
    startGame();
    return;
  }
  if (state.scene === 'win' || state.scene === 'lose') {
    startGame();
  }
}

attachInput(canvas, state, (clickedState, hotspotId, usedItem) => {
  // input.js calls this only for title / win / lose clicks.
  void clickedState;
  void hotspotId;
  void usedItem;
  onOverlayClick();
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'm' || event.key === 'M') {
    state.muted = !state.muted;
    setMuted(state.muted);
  }
});
setMuted(isMuted());

let last = performance.now();

function frame(now) {
  const dt = Math.min(now - last, 100);
  last = now;
  state.now = now;

  if (!state.paused) {
    tickDialogue(state, dt);
    if (stepWalk(state, dt) && state.pending) {
      const pending = state.pending;
      state.pending = null;
      interact(state, pending.hotspotId, pending.usedItem);
    }
    // A scene change (through play, not staging) puts Nora at that
    // scene's door.
    if (state.scene !== state._prevScene) {
      state._prevScene = state.scene;
      const entryX = SCENE_ENTRY_X[state.scene];
      if (entryX !== undefined) {
        state.nora.x = entryX;
        state.nora.y = 560;
        state.nora.tx = entryX;
        state.nora.ty = 560;
        state.nora.walking = false;
        state.nora.facing = 1;
      }
    }
    // The dawn timer runs while Nora works; at dawn the ship turns back.
    if (
      (state.scene === 'cottage' || state.scene === 'cliff' || state.scene === 'lamp') &&
      !state.flags.lampLit
    ) {
      state.dawnMs += dt;
      state.dawn = Math.min(1, state.dawnMs / DAWN_MS);
      if (state.dawn >= 1) {
        state.scene = 'lose';
        state._prevScene = 'lose';
        blip('lose');
        sayLines(state, loseLines());
      }
    }
  }

  draw(state, ctx, now);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
