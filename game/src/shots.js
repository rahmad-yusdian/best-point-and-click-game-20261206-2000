// The screenshot scenes behind ?shot=start|play|end. Each one stages a real game state —
// the same state a player reaches by playing — and returns the screen to draw over it, so
// the frame is what the game really looks like at that moment. No browser automation needed.
import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WON } from './render.js';

/**
 * Set `world` to the named scene (start, play or end; any other name is start) and return the
 * screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  const state = world.state;
  world.reset();
  if (name !== 'play' && name !== 'end') {
    // Title over the cottage, Nora by the fire, the cat watching.
    state.screen = SCREEN_TITLE;
    state.elapsed = 12;
    state.player.x = 700;
    state.player.targetX = 700;
    world.say('Nora', 'One night to save the ship. Oil the lamp, wind the crank, light it before dawn.');
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'play') {
    // Mid-game in the lamp room: the puzzle chain is nearly done — oil in, crank wound —
    // the inventory holds four objects, a dialogue line is showing, and the lamp is hovered.
    state.flags.keyTaken = true;
    state.flags.oilTaken = true;
    state.flags.matLifted = true;
    state.flags.drawerOpen = true;
    state.flags.handleTaken = true;
    state.flags.gateOpen = true;
    state.flags.crankFitted = true;
    state.flags.crankWound = true;
    state.flags.lampOiled = true;
    state.inventory = ['matches', 'note', 'oilcan', 'key', 'handle'];
    state.scene = 'lamp';
    state.screen = SCREEN_PLAY;
    state.elapsed = 96;
    state.timeLeft = 204;
    state.score = 550;
    state.player.x = 640;
    state.player.targetX = 690;
    state.player.facing = 1;
    state.hover = { id: 'lamp', x: 560, y: 130, w: 260, h: 330, label: 'The Great Lamp' };
    state.hoverMouseX = 690;
    state.hoverMouseY = 300;
    world.say('Nora', 'Oil in, crank wound. One match, and the light lives again.');
    return { screen: SCREEN_PLAY, best: 550 };
  }
  // The win: lamp lit, beam sweeping the bay, ship turning away.
  state.flags.keyTaken = true;
  state.flags.oilTaken = true;
  state.flags.matLifted = true;
  state.flags.drawerOpen = true;
  state.flags.handleTaken = true;
  state.flags.gateOpen = true;
  state.flags.crankFitted = true;
  state.flags.crankWound = true;
  state.flags.lampOiled = true;
  state.flags.lampLit = true;
  state.inventory = ['matches', 'note', 'oilcan', 'key', 'handle'];
  state.scene = 'lamp';
  state.screen = SCREEN_WON;
  state.elapsed = 210;
  state.timeLeft = 132;
  state.score = 1140;
  state.player.x = 640;
  state.player.targetX = 640;
  state.player.facing = 1;
  world.say('Nora', 'It catches! The great lamp blooms — light sweeps the bay!');
  return { screen: SCREEN_WON, best: 1140 };
}
