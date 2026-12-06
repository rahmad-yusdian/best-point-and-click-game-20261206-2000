// Sound for The Last Light of Wren Island: tiny synthesized blips from the
// Web Audio API. No audio files, no network. Everything is a short
// oscillator sweep, created lazily on the first user gesture (browsers
// refuse audio before interaction). Mute is a module-level flag the main
// loop toggles with the M key.

let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function audio() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch {
    return null;
  }
  return ctx;
}

// name -> [startHz, endHz, seconds, kind]
const SOUNDS = {
  click: [660, 520, 0.07, 'triangle'],
  take: [520, 880, 0.12, 'sine'],
  walk: [220, 180, 0.15, 'sine'],
  unlock: [330, 660, 0.18, 'triangle'],
  locked: [180, 140, 0.12, 'square'],
  feed: [880, 660, 0.2, 'sine'],
  pour: [300, 240, 0.25, 'sine'],
  crank: [160, 320, 0.16, 'sawtooth'],
  light: [440, 1320, 0.35, 'sine'],
  win: [523, 784, 0.6, 'triangle'],
  lose: [392, 196, 0.6, 'sine'],
};

export function blip(name) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  const spec = SOUNDS[name];
  if (!spec) return;
  const [from, to, seconds, kind] = spec;
  try {
    if (ac.state === 'suspended') void ac.resume();
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = kind;
    osc.frequency.setValueAtTime(from, ac.currentTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(to, 1), ac.currentTime + seconds);
    gain.gain.setValueAtTime(0.0001, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.12, ac.currentTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + seconds);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + seconds + 0.02);
  } catch {
    // Sound is garnish; a game that cannot beep still plays.
  }
}
