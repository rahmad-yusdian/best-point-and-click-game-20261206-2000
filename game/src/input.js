// Input for The Last Light of Wren Island: mouse position and clicks, hover
// detection over hotspots and the inventory strip, keyboard shortcuts, and
// Nora's walk. A click on a hotspot first walks Nora to it; the interaction
// fires when she arrives, so walking and using answer at once.

import { SCENES, ITEMS } from './scenes.js';
import { blip } from './audio.js';

function canvasPos(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * canvas.width;
  const y = ((event.clientY - rect.top) / rect.height) * canvas.height;
  return { x, y };
}

function hotspotAt(state, x, y) {
  const def = SCENES[state.scene];
  if (!def) return null;
  for (const hs of def.hotspots) {
    if (x >= hs.x && x <= hs.x + hs.w && y >= hs.y && y <= hs.y + hs.h) return hs;
  }
  return null;
}

// Which inventory slot (if any) sits under the pointer. Slots are laid out
// left to right in draw order; recompute their boxes the same way render.js
// does, using a scratch canvas for text measurement.
function inventoryHit(state, ctx, x, y) {
  if (y < 740 || y > 784) return null;
  let sx = 130;
  for (const itemId of state.inventory) {
    const item = ITEMS[itemId];
    if (!item) continue;
    if (x >= sx && x <= sx + 44 && y >= 740 && y <= 784) return itemId;
    sx += 52 + ctx.measureText(item.name).width + 22;
  }
  return null;
}

// Advance Nora toward her walk target. Returns true the frame she arrives.
export function stepWalk(state, dtMs) {
  const nora = state.nora;
  if (!nora.walking) return false;
  const dx = nora.tx - nora.x;
  const dy = nora.ty - nora.y;
  const dist = Math.hypot(dx, dy);
  const speed = 0.28; // canvas pixels per millisecond.
  const step = speed * dtMs;
  if (dist <= step) {
    nora.x = nora.tx;
    nora.y = nora.ty;
    nora.walking = false;
    return true;
  }
  nora.x += (dx / dist) * step;
  nora.y += (dy / dist) * step;
  nora.facing = dx >= 0 ? 1 : -1;
  // A little bob while she walks.
  nora.bob = (nora.bob || 0) + dtMs;
  return false;
}

export function attachInput(canvas, state, onHotspot) {
  const measure = document.createElement('canvas').getContext('2d');
  measure.font = '13px Georgia, serif';

  canvas.addEventListener('pointermove', (event) => {
    const pos = canvasPos(canvas, event);
    state.mouse = pos;
    state.hover = hotspotAt(state, pos.x, pos.y);
    const overItem = inventoryHit(state, measure, pos.x, pos.y);
    const overHotspot = !!state.hover;
    canvas.style.cursor = overHotspot || overItem ? 'pointer' : 'default';
  });

  canvas.addEventListener('pointerdown', (event) => {
    const pos = canvasPos(canvas, event);
    state.mouse = pos;
    // Title / win / lose screens: any click moves on.
    if (state.scene === 'title' || state.scene === 'win' || state.scene === 'lose') {
      onHotspot(state, null, null);
      return;
    }
    // Clicking an inventory item selects it (click again to put it away).
    const itemId = inventoryHit(state, measure, pos.x, pos.y);
    if (itemId) {
      state.selected = state.selected === itemId ? null : itemId;
      blip('click');
      return;
    }
    const hs = hotspotAt(state, pos.x, pos.y);
    if (!hs) {
      state.selected = null;
      return;
    }
    // Walk Nora to the hotspot, then use it.
    state.nora.tx = Math.min(Math.max(hs.x + hs.w / 2, 80), 1200);
    state.nora.ty = 560;
    state.nora.walking = true;
    state.pending = { hotspotId: hs.id, usedItem: state.selected };
    blip('click');
  });

  window.addEventListener('keydown', (event) => {
    if (event.key >= '1' && event.key <= '9') {
      const idx = Number(event.key) - 1;
      const itemId = state.inventory[idx];
      if (itemId) state.selected = state.selected === itemId ? null : itemId;
    } else if (event.key === 'Escape') {
      state.selected = null;
    } else if (event.key === 'p' || event.key === 'P') {
      state.paused = !state.paused;
    }
  });
}
