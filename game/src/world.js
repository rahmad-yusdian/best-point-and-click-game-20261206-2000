// The game's rules and state, with no drawing and no browser in it: Nora, the three scenes,
// the inventory, the puzzle chain and the dawn timer. step() advances one fixed step; clickAt()
// answers a click in logical coordinates. Every action writes a dialogue line and a sound name
// into the state, so the caller can show and play them without the world knowing about screens.
import { DAWN_SECONDS, PLAYER, STEP } from './config.js';
import { ITEMS, ITEM_ORDER, SCENES, catLine } from './scenes.js';

export const EVENT_WIN = 1;
export const EVENT_LOSE = 2;
export const EVENT_SOUND = 4;

const START_ITEMS = ['matches', 'note'];

export function createWorld(random) {
  const player = { x: 640, targetX: 640, facing: 1, walking: false, bob: 0 };
  const flags = {
    matLifted: false, keyTaken: false, oilTaken: false, drawerOpen: false,
    handleTaken: false, gateOpen: false, crankFitted: false, crankWound: false,
    lampOiled: false, lampLit: false,
  };
  const state = {
    player, flags,
    scene: 'cottage',
    screen: 'title',
    inventory: [...START_ITEMS],
    selected: null,
    hover: null,
    dialogue: ['Nora', 'One night to save the ship. Oil the lamp, wind the crank, light it before dawn.'],
    dialogueUntil: 0,
    score: 0,
    timeLeft: DAWN_SECONDS,
    elapsed: 0,
    best: 0,
    lastSound: null,
    muted: false,
  };

  function say(speaker, text) {
    state.dialogue = [speaker, text];
    state.dialogueUntil = state.elapsed + 5;
  }

  function sound(name) {
    state.lastSound = name;
  }

  function addScore(points) {
    state.score += points;
  }

  function takeItem(itemId) {
    if (!state.inventory.includes(itemId)) state.inventory.push(itemId);
    sound('pickup');
  }

  function reset() {
    player.x = SCENES.cottage.spawnX;
    player.targetX = player.x;
    player.facing = 1;
    player.walking = false;
    for (const key of Object.keys(flags)) flags[key] = false;
    state.scene = 'cottage';
    state.screen = 'title';
    state.inventory = [...START_ITEMS];
    state.selected = null;
    state.hover = null;
    state.score = 0;
    state.timeLeft = DAWN_SECONDS;
    state.elapsed = 0;
    state.lastSound = null;
    say('Nora', 'One night to save the ship. Oil the lamp, wind the crank, light it before dawn.');
  }

  /** The hotspots Nora can see and touch in her current scene right now. */
  function visibleHotspots() {
    return SCENES[state.scene].hotspots.filter((h) => !h.hidden || flags[h.hidden]);
  }

  function hotspotAt(x, y) {
    const list = visibleHotspots();
    for (let i = list.length - 1; i >= 0; i -= 1) {
      const h = list[i];
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
    }
    return null;
  }

  function goToScene(sceneId, spawnX) {
    state.scene = sceneId;
    player.x = spawnX;
    player.targetX = spawnX;
    state.selected = null;
    sound('step');
    say('Nora', SCENES[sceneId].name + '.');
  }

  /** The default (no item selected) action for a hotspot, once Nora has walked to it. */
  function useHotspot(h) {
    switch (h.id) {
      case 'oilcan':
        if (flags.oilTaken) { say('Nora', 'The shelf is empty now — the can is in my pack.'); break; }
        flags.oilTaken = true;
        takeItem('oilcan');
        addScore(50);
        say('Nora', 'Oil can, taken. The lamp will drink it gladly.');
        break;
      case 'key':
        if (flags.keyTaken) { say('Nora', 'Nothing left under the mat but dust.'); break; }
        flags.keyTaken = true;
        takeItem('key');
        addScore(100);
        say('Nora', 'A brass key! Shaped like a tiny anchor. Marmalade was right.');
        break;
      case 'handle':
        if (flags.handleTaken) { say('Nora', 'The drawer is empty now.'); break; }
        flags.handleTaken = true;
        takeItem('handle');
        addScore(100);
        say('Nora', 'The crank handle! Heavy, cold — and exactly what the lamp room needs.');
        break;
      case 'doormat':
        if (flags.matLifted) { say('Nora', 'The mat again? The key is already in my pack.'); break; }
        flags.matLifted = true;
        addScore(50);
        sound('pickup');
        say('Nora', 'Something hard under the mat — a brass key!');
        break;
      case 'drawer':
        if (flags.drawerOpen) { say('Nora', 'The drawer stands open, empty. Its secret is in my pack.'); break; }
        say('Nora', 'Locked tight. The keyhole is shaped like a tiny anchor…');
        sound('error');
        break;
      case 'cat': {
        const [who, line] = catLine(flags);
        if (!flags.catHinted) flags.catHinted = true;
        say(who, line);
        sound('talk');
        break;
      }
      case 'gate':
        if (flags.gateOpen) { say('Nora', 'The gate stands open, creaking in the sea wind.'); break; }
        say('Nora', 'Rusted shut. The padlock wants a brass key.');
        sound('error');
        break;
      case 'lamp':
        if (flags.lampLit) { say('Nora', 'Burning bright. The light is doing its work.'); break; }
        if (!flags.lampOiled) say('Nora', 'The wick is dry as bone. It needs oil first.');
        else if (!flags.crankWound) say('Nora', 'Oil is in — but the gears need winding before it will catch.');
        else say('Nora', 'Oiled and wound. All it needs now is a match.');
        break;
      case 'crank':
        if (flags.crankWound) { say('Nora', 'Wound tight. The gears hum, ready.'); break; }
        if (!flags.crankFitted) say('Nora', 'The crank turns on nothing — its handle is missing.');
        else say('Nora', 'The handle fits! But the crank still needs winding.');
        break;
      case 'fireplace':
        say('Nora', h.look);
        sound('talk');
        break;
      default:
        say('Nora', h.look || 'Nothing much here.');
        break;
    }
  }

  /** Using a selected inventory item on a hotspot. Returns true when it did something. */
  function useItemOn(itemId, h) {
    const item = ITEMS[itemId];
    const wrong = () => {
      say('Nora', `The ${item.name.toLowerCase()} won't help with that.`);
      sound('error');
    };
    if (h.id === 'drawer' && itemId === 'key') {
      if (flags.drawerOpen) { say('Nora', 'Already open.'); return true; }
      flags.drawerOpen = true;
      addScore(100);
      sound('use');
      say('Nora', 'The key turns! Inside the drawer — the missing crank handle!');
      return true;
    }
    if (h.id === 'gate' && itemId === 'key') {
      if (flags.gateOpen) { say('Nora', 'Already open.'); return true; }
      flags.gateOpen = true;
      addScore(100);
      sound('use');
      say('Nora', 'The padlock springs open. The way to the lamp room is clear!');
      return true;
    }
    if (h.id === 'lamp' && itemId === 'oilcan') {
      if (flags.lampOiled) { say('Nora', 'Already oiled. Enough — the lamp would drown.'); return true; }
      flags.lampOiled = true;
      addScore(100);
      sound('use');
      say('Nora', 'Oil glugs into the lamp. The wick darkens, ready.');
      return true;
    }
    if (h.id === 'crank' && itemId === 'handle') {
      if (flags.crankFitted) { say('Nora', 'Already fitted.'); return true; }
      flags.crankFitted = true;
      addScore(50);
      sound('use');
      say('Nora', 'The handle slots home with a clunk. Now — wind it!');
      return true;
    }
    if (h.id === 'crank' && itemId === 'oilcan') {
      say('Nora', 'A drop of oil on the gears — they turn smoother already. (Still needs winding, though.)');
      sound('use');
      return true;
    }
    if (h.id === 'lamp' && itemId === 'matches') {
      if (!flags.lampOiled) { say('Nora', 'The wick is dry — a match would only scorch it. Oil first.'); sound('error'); return true; }
      if (!flags.crankWound) { say('Nora', 'The lamp turns but will not catch — the crank needs winding first.'); sound('error'); return true; }
      flags.lampLit = true;
      addScore(200 + Math.floor(state.timeLeft) * 2);
      sound('win');
      say('Nora', 'It catches! The great lamp blooms — light sweeps the bay!');
      return true;
    }
    if (h.id === 'fireplace' && itemId === 'matches') {
      say('Nora', 'The fire is already lit. Save the matches for the lamp.');
      return true;
    }
    if (h.id === 'fireplace' && itemId === 'oilcan') {
      say('Nora', 'I will not waste lamp oil on the fire. The lamp comes first.');
      return true;
    }
    if (h.id === 'cat' && itemId === 'note') {
      const [who, line] = catLine(flags);
      say(who, line);
      sound('talk');
      return true;
    }
    wrong();
    return true;
  }

  /**
   * A click in logical coordinates. Nora walks to the hotspot first; the action fires when she
   * arrives (see step()). Clicking the inventory strip selects an item instead.
   */
  function clickAt(x, y) {
    if (state.screen !== 'play') return;
    // Inventory strip.
    if (y >= 652) {
      const index = Math.floor((x - 24) / 62);
      const ordered = state.inventory.slice().sort((a, b) => ITEM_ORDER.indexOf(a) - ITEM_ORDER.indexOf(b));
      const id = ordered[index];
      if (id && x >= 24 && index < ordered.length) {
        state.selected = state.selected === id ? null : id;
        if (state.selected) say('Nora', ITEMS[id].blurb);
        sound('click');
      }
      return;
    }
    const h = hotspotAt(x, y);
    if (!h) {
      // Walk to empty floor: Nora strolls where she is clicked.
      if (y < 580) {
        player.targetX = Math.max(30, Math.min(1250, x));
        state.selected = null;
      }
      return;
    }
    if (h.exit) {
      if (h.needs && !flags[h.needs]) {
        player.targetX = h.walkX;
        player.pending = { kind: 'blocked-exit', hotspot: h };
        return;
      }
      player.targetX = h.walkX;
      player.pending = { kind: 'exit', hotspot: h };
      return;
    }
    player.targetX = h.walkX;
    player.pending = { kind: 'hotspot', hotspot: h };
  }

  /** One fixed step. Returns event flags: EVENT_WIN, EVENT_LOSE, EVENT_SOUND. */
  function step(dt) {
    let events = 0;
    state.elapsed += dt;
    if (state.screen === 'play') {
      state.timeLeft -= dt;
      if (state.timeLeft <= 0) {
        state.timeLeft = 0;
        state.screen = 'lost';
        sound('lose');
        return EVENT_LOSE | EVENT_SOUND;
      }
    }
    // Walk toward the target; on arrival, do the pending action.
    const dx = player.targetX - player.x;
    if (Math.abs(dx) > PLAYER.arriveDistance) {
      player.walking = true;
      player.facing = dx > 0 ? 1 : -1;
      player.x += Math.sign(dx) * PLAYER.walkSpeed * dt;
      player.bob += dt * 10;
    } else {
      player.x = player.targetX;
      player.walking = false;
      // Arrived (or already standing there): do the pending action now.
      if (player.pending) {
          const pending = player.pending;
          player.pending = null;
          if (pending.kind === 'exit') {
            const target = pending.hotspot.exit;
            const spawn = target === 'cottage' ? 110 : target === 'cliff' ? 1150 : 200;
            goToScene(target, spawn);
          } else if (pending.kind === 'blocked-exit') {
            say('Nora', 'The rusted gate blocks the way to the lamp room.');
            sound('error');
          } else if (pending.kind === 'hotspot') {
            const h = pending.hotspot;
            if (state.selected) {
              const itemId = state.selected;
              state.selected = null;
              useItemOn(itemId, h);
            } else if (h.id === 'crank' && flags.crankFitted && !flags.crankWound) {
              flags.crankWound = true;
              addScore(100);
              sound('use');
              say('Nora', 'Round and round — the gears catch, the lamp hums. Wound!');
            } else {
              useHotspot(h);
            }
          }
        }
    }
    if (state.dialogueUntil && state.elapsed > state.dialogueUntil) {
      state.dialogue = ['Nora', ''];
      state.dialogueUntil = 0;
    }
    if (flags.lampLit && state.screen === 'play') {
      state.screen = 'won';
      if (state.score > state.best) state.best = state.score;
      return EVENT_WIN | EVENT_SOUND;
    }
    if (state.lastSound) events |= EVENT_SOUND;
    return events;
  }

  return { state, reset, step, clickAt, visibleHotspots, hotspotAt, say, sound };
}
