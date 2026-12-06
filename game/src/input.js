// Keyboard and pointer input. Clicks are queued with their logical coordinates and taken
// once by the loop, so a click between two frames is never lost and never counted twice.
// Hover position is kept live for hotspot labels and the cursor.
export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_MUTE = 4;

const CONFIRM = new Set(['Space', 'Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);

export function createInput(canvas, toLogical) {
  let actions = 0;
  const clicks = [];
  const hover = { x: -1, y: -1, inside: false };

  window.addEventListener('keydown', (event) => {
    if (CONFIRM.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CONFIRM;
    } else if (PAUSE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_PAUSE;
    } else if (event.code === 'KeyM') {
      if (!event.repeat) actions |= ACTION_MUTE;
    } else if (/^Digit[1-9]$/.test(event.code)) {
      clicks.push({ kind: 'key', digit: Number(event.code.slice(5)) });
    } else return;
    event.preventDefault();
  });

  canvas.addEventListener('pointermove', (event) => {
    const p = toLogical(event.clientX, event.clientY);
    hover.x = p.x;
    hover.y = p.y;
    hover.inside = true;
  });
  canvas.addEventListener('pointerleave', () => {
    hover.inside = false;
  });
  canvas.addEventListener('pointerdown', (event) => {
    const p = toLogical(event.clientX, event.clientY);
    clicks.push({ kind: 'click', x: p.x, y: p.y });
  });

  return {
    hover,
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    /** The queued clicks and digit presses since the last call. */
    takeClicks() {
      return clicks.splice(0, clicks.length);
    },
  };
}
