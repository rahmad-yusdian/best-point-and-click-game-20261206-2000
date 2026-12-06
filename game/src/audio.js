// Tiny synthesised sounds: no audio files, just the Web Audio oscillator, so the game
// stays a handful of static files and plays with no network request.
export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (!context) {
      try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        context = new AudioContext();
      } catch {
        context = null;
      }
    }
    if (context && context.state === 'suspended') context.resume().catch(() => {});
    return context;
  }

  function tone(freq, at, dur, type, gain) {
    const ctx = ensure();
    if (!ctx || muted) return;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(0, ctx.currentTime + at);
    amp.gain.linearRampToValueAtTime(gain, ctx.currentTime + at + 0.01);
    amp.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + at + dur);
    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(ctx.currentTime + at);
    osc.stop(ctx.currentTime + at + dur + 0.05);
  }

  return {
    unlock() { ensure(); },
    setMuted(value) { muted = value; },
    isMuted() { return muted; },
    play(name) {
      if (muted) return;
      ensure();
      switch (name) {
        case 'click': tone(660, 0, 0.06, 'sine', 0.08); break;
        case 'step': tone(220, 0, 0.05, 'triangle', 0.05); break;
        case 'pickup': tone(523, 0, 0.09, 'sine', 0.12); tone(784, 0.07, 0.12, 'sine', 0.12); break;
        case 'use': tone(392, 0, 0.08, 'triangle', 0.12); tone(523, 0.08, 0.1, 'triangle', 0.12); tone(659, 0.16, 0.14, 'triangle', 0.12); break;
        case 'talk': tone(440, 0, 0.07, 'sine', 0.07); tone(494, 0.08, 0.09, 'sine', 0.07); break;
        case 'error': tone(160, 0, 0.15, 'sawtooth', 0.06); break;
        case 'win': [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.25, 'sine', 0.14)); break;
        case 'lose': [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.16, 0.3, 'triangle', 0.1)); break;
        default: break;
      }
    },
  };
}
