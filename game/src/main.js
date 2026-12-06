// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s steps
// (several in a slow frame, none in a fast one), and the renderer paints what is there. The game
// moves between five screens: title, play, paused, won and lost.
//
// ?seed=N fixes the randomness. ?shot=start|play|end (with &seed=N) stages that scene instead
// of running the loop, paints it twice and sets window.__shotReady for a screenshot.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_LOSE, EVENT_WIN } from './world.js';
import { ACTION_CONFIRM, ACTION_MUTE, ACTION_PAUSE, createInput } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer, SCREEN_LOST, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WON } from './render.js';
import { ITEM_ORDER } from './scenes.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();

/** Convert a client-pixel pointer position to logical 1280x720 coordinates. */
function toLogical(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (clientX - rect.left) * (1280 / rect.width),
    y: (clientY - rect.top) * (720 / rect.height),
  };
}

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, toLogical);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  // Screen readers (and anyone watching the page's text) hear the screen changes.
  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    world.state.screen = SCREEN_PLAY;
    screen = SCREEN_PLAY;
    accumulator = 0;
    audio.unlock();
    announce('Playing. Relight the great lamp before dawn.');
  }

  function endGame(won) {
    screen = won ? SCREEN_WON : SCREEN_LOST;
    if (world.state.score > best) {
      best = world.state.score;
      saveBest(best);
    }
    announce(won
      ? `The light lives again! Score ${world.state.score}. Best ${best}.`
      : `Dawn breaks over dark rocks. Score ${world.state.score}. Best ${best}.`);
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_MUTE) {
      audio.setMuted(!audio.isMuted());
      world.state.muted = audio.isMuted();
    }
    if (actions & ACTION_CONFIRM) {
      if (screen === SCREEN_TITLE) startGame();
      else if (screen === SCREEN_WON || screen === SCREEN_LOST) startGame();
      else if (screen === SCREEN_PAUSED) {
        screen = SCREEN_PLAY;
        world.state.screen = SCREEN_PLAY;
        announce('Playing.');
      }
    }
    if (actions & ACTION_PAUSE) {
      if (screen === SCREEN_PLAY) {
        screen = SCREEN_PAUSED;
        world.state.screen = SCREEN_PAUSED;
        announce('Paused.');
      } else if (screen === SCREEN_PAUSED) {
        screen = SCREEN_PLAY;
        world.state.screen = SCREEN_PLAY;
        announce('Playing.');
      }
    }
  }

  function handleClicks() {
    for (const click of input.takeClicks()) {
      if (click.kind === 'key') {
        const ordered = world.state.inventory.slice().sort((a, b) => ITEM_ORDER.indexOf(a) - ITEM_ORDER.indexOf(b));
        const id = ordered[click.digit - 1];
        if (id && screen === SCREEN_PLAY) {
          world.state.selected = world.state.selected === id ? null : id;
          audio.play('click');
        }
        continue;
      }
      if (screen === SCREEN_TITLE || screen === SCREEN_WON || screen === SCREEN_LOST) {
        startGame();
        continue;
      }
      if (screen === SCREEN_PAUSED) {
        screen = SCREEN_PLAY;
        world.state.screen = SCREEN_PLAY;
        continue;
      }
      if (screen === SCREEN_PLAY) {
        audio.unlock();
        world.clickAt(click.x, click.y);
      }
    }
  }

  function updateHover() {
    const hover = input.hover;
    const state = world.state;
    state.hoverMouseX = hover.x;
    state.hoverMouseY = hover.y;
    if (!hover.inside || screen !== SCREEN_PLAY || hover.y >= 580) {
      state.hover = null;
    } else {
      state.hover = world.hotspotAt(hover.x, hover.y);
    }
    canvas.style.cursor = state.hover ? 'pointer' : 'default';
  }

  function step() {
    const events = world.step(STEP);
    if (events & EVENT_WIN) endGame(true);
    else if (events & EVENT_LOSE) endGame(false);
    if (world.state.lastSound) {
      audio.play(world.state.lastSound);
      world.state.lastSound = null;
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    handleClicks();
    updateHover();
    if (screen === SCREEN_PLAY) {
      while (accumulator >= STEP && screen === SCREEN_PLAY) {
        step();
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
      if (screen === SCREEN_TITLE) world.state.elapsed += STEP;
    }
    renderer.draw(world.state, screen, best);
  }

  // Leaving the tab pauses a running game rather than letting the dawn timer run unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      world.state.screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce('The Last Light of Wren Island. Press Space or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();

// Debug hook: lets a test driver (or a curious player) read the live game state.
window.__wren = world;
