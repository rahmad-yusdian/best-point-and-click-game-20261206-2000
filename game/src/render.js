// Everything the player sees: the three painted scenes, Nora, the hotspot sparkles and
// labels, the dialogue bar, the inventory strip, the HUD and the title / pause / end screens.
// It only reads state — it never changes it — so the screenshots are the game itself.
import { FIELD, FONT, LAYOUT, PALETTE, UI_FONT } from './config.js';
import { ITEMS, ITEM_ORDER, OBJECTIVE, SCENES } from './scenes.js';
import { createRandom } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_WON = 'won';
export const SCREEN_LOST = 'lost';

/** Fixed stars, so every render of the cliff is the same sky. */
const STARS = (() => {
  const random = createRandom(20261206);
  const stars = [];
  for (let i = 0; i < 70; i += 1) stars.push({ x: random() * 1280, y: random() * 300, r: 0.6 + random() * 1.4 });
  return stars;
})();

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function sparkle(ctx, x, y, size, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = PALETTE.hotspot;
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.quadraticCurveTo(x, y, x + size, y);
  ctx.quadraticCurveTo(x, y, x, y + size);
  ctx.quadraticCurveTo(x, y, x - size, y);
  ctx.quadraticCurveTo(x, y, x, y - size);
  ctx.fill();
  ctx.restore();
}

function drawMoon(ctx, x, y, r) {
  ctx.save();
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(180,160,120,0.5)';
  ctx.beginPath();
  ctx.arc(x - r * 0.3, y - r * 0.2, r * 0.18, 0, Math.PI * 2);
  ctx.arc(x + r * 0.25, y + r * 0.3, r * 0.14, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawStars(ctx) {
  ctx.save();
  ctx.fillStyle = '#dfe8ff';
  for (const s of STARS) {
    ctx.globalAlpha = 0.4 + 0.6 * ((s.x * 7 + s.y * 13) % 10) / 10;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawSea(ctx, y, elapsed) {
  const grad = ctx.createLinearGradient(0, y, 0, 580);
  grad.addColorStop(0, '#1d4258');
  grad.addColorStop(1, '#0d1f30');
  ctx.fillStyle = grad;
  ctx.fillRect(0, y, 1280, 580 - y);
  ctx.strokeStyle = 'rgba(220,235,255,0.25)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row += 1) {
    ctx.beginPath();
    for (let x = 0; x <= 1280; x += 32) {
      const yy = y + 18 + row * 26 + Math.sin((x + elapsed * 30 + row * 90) / 90) * 5;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
}

export function createRenderer(canvas) {
  canvas.width = FIELD.width;
  canvas.height = FIELD.height;
  const ctx = canvas.getContext('2d');

  function drawNora(x, floorY, facing, walking, bob, lit) {
    const bounce = walking ? Math.abs(Math.sin(bob)) * 4 : 0;
    const y = floorY - bounce;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(facing, 1);
    // Shadow.
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 26, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    // Legs.
    const step = walking ? Math.sin(bob) * 8 : 0;
    ctx.fillStyle = '#2c2f3a';
    ctx.fillRect(-12 + step, -26, 9, 26);
    ctx.fillRect(3 - step, -26, 9, 26);
    // Red coat.
    ctx.fillStyle = PALETTE.coat;
    ctx.beginPath();
    ctx.moveTo(-20, -24);
    ctx.lineTo(-14, -62);
    ctx.lineTo(14, -62);
    ctx.lineTo(20, -24);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8e2318';
    ctx.fillRect(-20, -28, 40, 5);
    // Arm holding a small lantern.
    ctx.strokeStyle = PALETTE.coat;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(10, -56);
    ctx.lineTo(26, -38);
    ctx.stroke();
    ctx.fillStyle = lit ? PALETTE.lampGlow : '#c9a86a';
    ctx.beginPath();
    ctx.arc(28, -34, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5a4632';
    ctx.lineWidth = 2;
    ctx.stroke();
    // Head, hair bun, yellow scarf.
    ctx.fillStyle = PALETTE.skin;
    ctx.beginPath();
    ctx.arc(0, -74, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.hair;
    ctx.beginPath();
    ctx.arc(0, -78, 13, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-9, -86, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.scarf;
    ctx.fillRect(-13, -64, 26, 7);
    ctx.fillRect(6, -58, 6, 14);
    ctx.restore();
  }

  function drawCat(x, y, elapsed) {
    const tail = Math.sin(elapsed * 2) * 6;
    ctx.save();
    ctx.translate(x, y);
    // Curled clockwork cat: brass body, ticking tail.
    ctx.fillStyle = '#b08d3e';
    ctx.beginPath();
    ctx.ellipse(0, 0, 42, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(34, -14, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a6d2c';
    ctx.beginPath();
    ctx.moveTo(24, -26);
    ctx.lineTo(28, -38);
    ctx.lineTo(33, -26);
    ctx.closePath();
    ctx.moveTo(36, -28);
    ctx.lineTo(42, -38);
    ctx.lineTo(45, -26);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1a2233';
    ctx.beginPath();
    ctx.arc(38, -16, 2.5, 0, Math.PI * 2);
    ctx.arc(30, -16, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d9b45a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-38, -4);
    ctx.quadraticCurveTo(-58, -18, -48 + tail, -30);
    ctx.stroke();
    // Tiny gears on her side.
    ctx.strokeStyle = '#6e5620';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-6, -2, 7, 0, Math.PI * 2);
    ctx.arc(8, 4, 5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function paintCottage(state) {
    const t = state.elapsed;
    // Plaster walls and wood floor.
    ctx.fillStyle = '#8a6f4d';
    ctx.fillRect(0, 0, 1280, 580);
    ctx.fillStyle = '#7a5f42';
    for (let y = 60; y < 580; y += 90) ctx.fillRect(0, y, 1280, 4);
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(0, 500, 1280, 80);
    ctx.fillStyle = '#5a3d26';
    for (let x = 0; x < 1280; x += 110) ctx.fillRect(x, 500, 3, 80);
    // Window with moon and sea.
    ctx.fillStyle = '#101d33';
    roundRect(ctx, 480, 90, 220, 170, 8);
    ctx.fill();
    drawMoon(ctx, 640, 150, 34);
    ctx.fillStyle = '#274b63';
    ctx.fillRect(488, 200, 204, 52);
    ctx.strokeStyle = '#4a3220';
    ctx.lineWidth = 10;
    roundRect(ctx, 480, 90, 220, 170, 8);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(590, 90);
    ctx.lineTo(590, 260);
    ctx.moveTo(480, 175);
    ctx.lineTo(700, 175);
    ctx.stroke();
    // Fireplace with a living fire.
    ctx.fillStyle = '#5d4a3a';
    ctx.fillRect(60, 250, 200, 230);
    ctx.fillStyle = '#241a12';
    ctx.beginPath();
    ctx.arc(160, 420, 62, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(98, 420, 124, 60);
    const flick = 0.75 + 0.25 * Math.sin(t * 7) * Math.sin(t * 3.1);
    ctx.fillStyle = 'rgba(255,154,60,' + (0.55 * flick) + ')';
    ctx.beginPath();
    ctx.ellipse(160, 430, 66, 46, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.fire;
    ctx.beginPath();
    ctx.moveTo(160, 372);
    ctx.quadraticCurveTo(186, 410, 176, 442);
    ctx.quadraticCurveTo(160, 452, 144, 442);
    ctx.quadraticCurveTo(134, 410, 160, 372);
    ctx.fill();
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(120, 452, 80, 10);
    // Shelf with the oil can.
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(300, 320, 150, 12);
    ctx.fillStyle = '#7d9bb5';
    ctx.fillRect(312, 282, 26, 38);
    ctx.fillStyle = '#a8673c';
    ctx.beginPath();
    ctx.arc(415, 300, 18, 0, Math.PI * 2);
    ctx.fill();
    if (!state.flags.oilTaken) drawOilCan(360, 292);
    // Rug and doormat.
    ctx.fillStyle = '#7a2e2e';
    roundRect(ctx, 520, 500, 220, 46, 10);
    ctx.fill();
    ctx.fillStyle = '#c9a86a';
    ctx.strokeStyle = '#8a6f4d';
    ctx.lineWidth = 3;
    roundRect(ctx, 560, 502, 140, 42, 6);
    ctx.fill();
    ctx.stroke();
    if (state.flags.matLifted && !state.flags.keyTaken) {
      ctx.save();
      ctx.translate(630, 500);
      ctx.rotate(-0.35);
      ctx.fillStyle = '#c9a86a';
      ctx.fillRect(-70, -20, 140, 40);
      ctx.restore();
      drawKey(606, 506, 1);
    }
    // Sea-chest drawer.
    ctx.fillStyle = PALETTE.wood;
    roundRect(ctx, 820, 330, 150, 150, 6);
    ctx.fill();
    ctx.strokeStyle = PALETTE.woodDark;
    ctx.lineWidth = 3;
    roundRect(ctx, 836, 350, 118, 56, 4);
    ctx.stroke();
    ctx.fillStyle = '#d9b45a';
    ctx.beginPath();
    ctx.arc(895, 378, 7, 0, Math.PI * 2);
    ctx.fill();
    if (state.flags.drawerOpen) {
      ctx.fillStyle = '#241a12';
      ctx.fillRect(836, 350, 118, 56);
      if (!state.flags.handleTaken) drawHandle(885, 372);
    }
    // Cat by the fire.
    drawCat(1055, 470, t);
    // Door to the cliff.
    ctx.fillStyle = '#3a2a1a';
    roundRect(ctx, 1150, 260, 100, 240, 6);
    ctx.fill();
    ctx.fillStyle = '#5a4632';
    ctx.fillRect(1162, 272, 76, 216);
    ctx.fillStyle = '#d9b45a';
    ctx.beginPath();
    ctx.arc(1228, 380, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  function paintCliff(state) {
    const t = state.elapsed;
    // Night sky, stars, moon, sea.
    const sky = ctx.createLinearGradient(0, 0, 0, 420);
    sky.addColorStop(0, '#060a14');
    sky.addColorStop(1, '#12233d');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 1280, 420);
    drawStars(ctx);
    drawMoon(ctx, 1050, 110, 44);
    drawSea(ctx, 330, t);
    // Distant ship, small against the dark.
    ctx.fillStyle = '#0a1220';
    ctx.fillRect(180, 368, 90, 16);
    ctx.fillRect(210, 352, 8, 18);
    ctx.fillStyle = PALETTE.lampGlow;
    ctx.beginPath();
    ctx.arc(196, 360, 3, 0, Math.PI * 2);
    ctx.fill();
    // Rocky cliff ground.
    ctx.fillStyle = '#2b2f38';
    ctx.beginPath();
    ctx.moveTo(0, 580);
    ctx.lineTo(0, 470);
    ctx.lineTo(220, 440);
    ctx.lineTo(520, 470);
    ctx.lineTo(820, 440);
    ctx.lineTo(1080, 470);
    ctx.lineTo(1280, 450);
    ctx.lineTo(1280, 580);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3a3f4a';
    ctx.beginPath();
    ctx.ellipse(180, 500, 90, 18, 0, 0, Math.PI * 2);
    ctx.ellipse(700, 512, 110, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    // The lighthouse tower, dark lamp waiting.
    ctx.fillStyle = '#c9c2b2';
    ctx.beginPath();
    ctx.moveTo(1060, 470);
    ctx.lineTo(1085, 180);
    ctx.lineTo(1145, 180);
    ctx.lineTo(1170, 470);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8e2f26';
    ctx.fillRect(1072, 330, 86, 34);
    ctx.fillStyle = '#1a2233';
    ctx.fillRect(1080, 140, 70, 44);
    ctx.fillStyle = state.flags.lampLit ? PALETTE.lampGlow : '#2c3a4a';
    ctx.fillRect(1088, 148, 54, 28);
    ctx.fillStyle = '#1a2233';
    ctx.beginPath();
    ctx.moveTo(1076, 140);
    ctx.lineTo(1115, 116);
    ctx.lineTo(1154, 140);
    ctx.closePath();
    ctx.fill();
    // Old rowboat.
    ctx.fillStyle = '#6b4a2f';
    ctx.beginPath();
    ctx.moveTo(150, 470);
    ctx.lineTo(370, 470);
    ctx.lineTo(340, 510);
    ctx.lineTo(180, 510);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#4a3220';
    ctx.fillRect(170, 486, 160, 8);
    // Tide pool.
    ctx.fillStyle = '#274b63';
    ctx.beginPath();
    ctx.ellipse(510, 512, 90, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e07a5f';
    ctx.beginPath();
    ctx.arc(480, 508, 8, 0, Math.PI * 2);
    ctx.arc(540, 516, 7, 0, Math.PI * 2);
    ctx.fill();
    // Gull on the rock.
    ctx.fillStyle = '#e8e8e8';
    ctx.beginPath();
    ctx.ellipse(700, 220, 26, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(722, 200, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8a13c';
    ctx.beginPath();
    ctx.moveTo(731, 198);
    ctx.lineTo(742, 201);
    ctx.lineTo(731, 204);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3a3f4a';
    ctx.beginPath();
    ctx.ellipse(700, 292, 60, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    // Rusted gate.
    ctx.strokeStyle = state.flags.gateOpen ? '#5a4632' : '#7a5a3a';
    ctx.lineWidth = 8;
    ctx.beginPath();
    for (let i = 0; i < 5; i += 1) {
      ctx.moveTo(846 + i * 26, 290);
      ctx.lineTo(846 + i * 26, 500);
    }
    ctx.moveTo(840, 320);
    ctx.lineTo(960, 320);
    ctx.moveTo(840, 470);
    ctx.lineTo(960, 470);
    ctx.stroke();
    if (state.flags.gateOpen) {
      ctx.save();
      ctx.translate(900, 395);
      ctx.rotate(0.5);
      ctx.strokeStyle = '#7a5a3a';
      ctx.lineWidth = 8;
      ctx.strokeRect(-55, -100, 110, 200);
      ctx.restore();
    } else {
      ctx.fillStyle = '#d9b45a';
      ctx.beginPath();
      ctx.arc(900, 400, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#8a6d2c';
      ctx.fillRect(894, 400, 12, 18);
    }
    // Path back: a wooden signpost.
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(52, 330, 10, 150);
    ctx.fillRect(22, 330, 70, 26);
  }

  function paintLamp(state) {
    const t = state.elapsed;
    const lit = state.flags.lampLit;
    // Round room.
    const wall = ctx.createLinearGradient(0, 0, 0, 580);
    wall.addColorStop(0, '#2c3550');
    wall.addColorStop(1, '#1a2233');
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, 1280, 580);
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 3;
    for (let x = 120; x < 1280; x += 160) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x - 40, 580);
      ctx.stroke();
    }
    ctx.fillStyle = '#3a3f4a';
    ctx.fillRect(0, 500, 1280, 80);
    // Window with the ship.
    ctx.fillStyle = '#101d33';
    roundRect(ctx, 1090, 150, 150, 220, 70);
    ctx.fill();
    drawMoon(ctx, 1140, 200, 22);
    ctx.fillStyle = '#274b63';
    ctx.fillRect(1098, 300, 134, 62);
    ctx.fillStyle = '#0a1220';
    ctx.fillRect(1120, 330, 60, 10);
    ctx.fillStyle = PALETTE.lampGlow;
    ctx.beginPath();
    ctx.arc(1130, 326, 2.5, 0, Math.PI * 2);
    ctx.fill();
    // The great lamp on its pedestal, ringed by the lens.
    if (lit) {
      const glow = ctx.createRadialGradient(690, 300, 20, 690, 300, 320);
      glow.addColorStop(0, 'rgba(255,233,168,0.55)');
      glow.addColorStop(1, 'rgba(255,233,168,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(340, 0, 700, 580);
    }
    ctx.fillStyle = '#3a3f4a';
    ctx.fillRect(640, 430, 100, 70);
    ctx.fillStyle = '#4a4f5a';
    ctx.fillRect(620, 420, 140, 16);
    ctx.strokeStyle = '#8a94a8';
    ctx.lineWidth = 5;
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.arc(690, 300, 62 + i * 16, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    }
    ctx.fillStyle = lit ? PALETTE.lampGlow : '#2c3a4a';
    ctx.beginPath();
    ctx.arc(690, 300, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = lit ? '#fff6d8' : '#1c2733';
    ctx.beginPath();
    ctx.arc(690, 300, 30, 0, Math.PI * 2);
    ctx.fill();
    if (lit) {
      // The beam sweeps the bay.
      ctx.save();
      ctx.translate(690, 300);
      ctx.rotate(Math.sin(t * 0.5) * 0.5 - 0.4);
      const beam = ctx.createLinearGradient(0, 0, 640, 0);
      beam.addColorStop(0, 'rgba(255,233,168,0.5)');
      beam.addColorStop(1, 'rgba(255,233,168,0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.lineTo(640, -90);
      ctx.lineTo(640, 90);
      ctx.lineTo(0, 16);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    // Winding crank.
    ctx.fillStyle = '#5a4632';
    ctx.beginPath();
    ctx.arc(445, 430, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8a94a8';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(445, 430, 42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(445, 430);
    ctx.lineTo(445, 388);
    ctx.moveTo(445, 430);
    ctx.lineTo(481, 430);
    ctx.moveTo(445, 430);
    ctx.lineTo(445, 472);
    ctx.moveTo(445, 430);
    ctx.lineTo(409, 430);
    ctx.stroke();
    if (state.flags.crankFitted) drawHandle(445, 388);
    else {
      ctx.fillStyle = '#c0392b';
      ctx.beginPath();
      ctx.arc(445, 388, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    // Logbook desk.
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(170, 460, 140, 14);
    ctx.fillRect(182, 474, 10, 40);
    ctx.fillRect(288, 474, 10, 40);
    ctx.fillStyle = '#e8dcc0';
    ctx.save();
    ctx.translate(240, 448);
    ctx.rotate(-0.08);
    ctx.fillRect(-34, -12, 68, 26);
    ctx.strokeStyle = '#5a4632';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-28, -5 + i * 7);
      ctx.lineTo(28, -5 + i * 7);
      ctx.stroke();
    }
    ctx.restore();
    // Spiral stairs hint at the left edge.
    ctx.fillStyle = '#2c2f3a';
    for (let i = 0; i < 6; i += 1) ctx.fillRect(14, 470 - i * 26, 70 - i * 6, 12);
  }

  function drawOilCan(x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#8a94a8';
    ctx.fillRect(-16, -12, 34, 30);
    ctx.fillStyle = '#6e7686';
    ctx.fillRect(-16, -12, 34, 6);
    ctx.beginPath();
    ctx.moveTo(18, -6);
    ctx.lineTo(34, -20);
    ctx.lineTo(34, -12);
    ctx.lineTo(18, 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5a4632';
    ctx.fillRect(-6, -20, 10, 8);
    ctx.restore();
  }

  function drawKey(x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.strokeStyle = '#d9b45a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(8, 0);
    ctx.lineTo(26, 0);
    ctx.moveTo(22, 0);
    ctx.lineTo(22, 8);
    ctx.moveTo(26, 0);
    ctx.lineTo(26, 8);
    ctx.stroke();
    ctx.restore();
  }

  function drawHandle(x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = '#8a94a8';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 12);
    ctx.lineTo(0, 26);
    ctx.stroke();
    ctx.fillStyle = '#5a4632';
    ctx.fillRect(-5, 24, 10, 10);
    ctx.restore();
  }

  function drawItemIcon(itemId, x, y, size) {
    const cx = x + size / 2;
    const cy = y + size / 2;
    ctx.save();
    if (itemId === 'matches') {
      ctx.fillStyle = '#c0392b';
      ctx.fillRect(cx - 14, cy - 8, 28, 16);
      ctx.fillStyle = '#f2c94c';
      ctx.fillRect(cx - 14, cy - 8, 28, 4);
      ctx.strokeStyle = '#f4ead2';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - 8, cy + 2);
      ctx.lineTo(cx + 8, cy + 2);
      ctx.stroke();
    } else if (itemId === 'note') {
      ctx.fillStyle = '#e8dcc0';
      ctx.fillRect(cx - 12, cy - 15, 24, 30);
      ctx.strokeStyle = '#5a4632';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 4; i += 1) {
        ctx.beginPath();
        ctx.moveTo(cx - 8, cy - 8 + i * 6);
        ctx.lineTo(cx + 8, cy - 8 + i * 6);
        ctx.stroke();
      }
    } else if (itemId === 'oilcan') {
      drawOilCan(cx, cy + 4);
    } else if (itemId === 'key') {
      drawKey(cx - 4, cy, 1.2);
    } else if (itemId === 'handle') {
      drawHandle(cx, cy);
    }
    ctx.restore();
  }

  function drawHotspotMarkers(state) {
    const pulse = 0.55 + 0.45 * Math.sin(state.elapsed * 3);
    for (const h of SCENES[state.scene].hotspots) {
      if (h.hidden && !state.flags[h.hidden]) continue;
      if (h.take && state.inventory.includes(h.take)) continue;
      const cx = h.x + h.w / 2;
      const cy = h.y + 8;
      if (h.exit) {
        ctx.fillStyle = 'rgba(255,233,168,' + (0.5 * pulse + 0.3) + ')';
        ctx.beginPath();
        ctx.moveTo(cx, cy + 12);
        ctx.lineTo(cx - 9, cy - 4);
        ctx.lineTo(cx + 9, cy - 4);
        ctx.closePath();
        ctx.fill();
      } else {
        sparkle(ctx, cx, cy, 7, 0.5 * pulse + 0.35);
      }
    }
    // Hovered hotspot: outline and label.
    const hover = state.hover;
    if (hover && hover.id) {
      ctx.strokeStyle = PALETTE.hotspot;
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      roundRect(ctx, hover.x - 3, hover.y - 3, hover.w + 6, hover.h + 6, 8);
      ctx.stroke();
      ctx.setLineDash([]);
      const label = state.selected
        ? 'Use ' + ITEMS[state.selected].name + ' on ' + hover.label
        : hover.label;
      ctx.font = '600 15px ' + UI_FONT;
      const w = ctx.measureText(label).width + 20;
      let lx = Math.max(8, Math.min(1280 - w - 8, state.hoverMouseX - w / 2));
      const ly = Math.max(8, state.hoverMouseY - 34);
      ctx.fillStyle = 'rgba(10,14,24,0.88)';
      roundRect(ctx, lx, ly, w, 26, 6);
      ctx.fill();
      ctx.fillStyle = PALETTE.text;
      ctx.textBaseline = 'middle';
      ctx.fillText(label, lx + 10, ly + 14);
    }
  }

  function drawDialogue(state) {
    ctx.fillStyle = PALETTE.panel;
    ctx.fillRect(0, LAYOUT.dialogueY, 1280, LAYOUT.dialogueHeight);
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, LAYOUT.dialogueY);
    ctx.lineTo(1280, LAYOUT.dialogueY);
    ctx.stroke();
    const [speaker, text] = state.dialogue;
    const line = text || 'Click something — the lamp, the cat, the door — and see what answers.';
    ctx.font = 'italic 600 17px ' + FONT;
    const prefix = speaker + ': ';
    const prefixWidth = ctx.measureText(prefix).width;
    ctx.font = '17px ' + FONT;
    const first = wrapText(ctx, line, 1232 - prefixWidth);
    const second = first.slice(1);
    ctx.textBaseline = 'alphabetic';
    ctx.font = 'italic 600 17px ' + FONT;
    ctx.fillStyle = PALETTE.scarf;
    ctx.fillText(prefix, 24, LAYOUT.dialogueY + 27);
    ctx.font = '17px ' + FONT;
    ctx.fillStyle = PALETTE.text;
    ctx.fillText(first[0] || '', 24 + prefixWidth, LAYOUT.dialogueY + 27);
    if (second.length > 0) ctx.fillText(second[0], 24, LAYOUT.dialogueY + 53);
  }

  function drawInventory(state) {
    ctx.fillStyle = '#121826';
    ctx.fillRect(0, LAYOUT.inventoryY, 1280, LAYOUT.inventoryHeight);
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, LAYOUT.inventoryY);
    ctx.lineTo(1280, LAYOUT.inventoryY);
    ctx.stroke();
    const ordered = state.inventory.slice().sort((a, b) => ITEM_ORDER.indexOf(a) - ITEM_ORDER.indexOf(b));
    ordered.forEach((id, i) => {
      const x = 24 + i * 62;
      const y = LAYOUT.inventoryY + 6;
      ctx.fillStyle = state.selected === id ? '#3a2f14' : '#1e2636';
      roundRect(ctx, x, y, LAYOUT.slotSize, LAYOUT.slotSize, 8);
      ctx.fill();
      ctx.strokeStyle = state.selected === id ? PALETTE.scarf : PALETTE.panelEdge;
      ctx.lineWidth = state.selected === id ? 3 : 1.5;
      roundRect(ctx, x, y, LAYOUT.slotSize, LAYOUT.slotSize, 8);
      ctx.stroke();
      drawItemIcon(id, x, y, LAYOUT.slotSize);
      ctx.font = '600 10px ' + UI_FONT;
      ctx.fillStyle = PALETTE.muted;
      ctx.textAlign = 'center';
      ctx.fillText(String(i + 1), x + LAYOUT.slotSize / 2, y + LAYOUT.slotSize - 4);
      ctx.textAlign = 'left';
    });
    ctx.font = '600 13px ' + UI_FONT;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('INVENTORY — click an item, then click where to use it', 24 + ordered.length * 62 + 16, LAYOUT.inventoryY + 38);
    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('M mute · P pause · 1–5 select item', 1256, LAYOUT.inventoryY + 38);
    ctx.textAlign = 'left';
  }

  function drawHud(state, best) {
    ctx.font = '600 15px ' + UI_FONT;
    ctx.fillStyle = 'rgba(10,14,24,0.72)';
    const ow = ctx.measureText(OBJECTIVE).width + 28;
    roundRect(ctx, 12, 10, ow, 30, 8);
    ctx.fill();
    ctx.fillStyle = PALETTE.text;
    ctx.fillText('✦ ' + OBJECTIVE, 26, 30);
    const secs = Math.max(0, Math.ceil(state.timeLeft));
    const clock = Math.floor(secs / 60) + ':' + String(secs % 60).padStart(2, '0');
    ctx.font = '700 20px ' + UI_FONT;
    const label = 'Dawn in ' + clock;
    const lw = ctx.measureText(label).width + 28;
    ctx.fillStyle = secs <= 60 ? 'rgba(120,20,20,0.85)' : 'rgba(10,14,24,0.72)';
    roundRect(ctx, 1280 - lw - 12, 10, lw, 30, 8);
    ctx.fill();
    ctx.fillStyle = secs <= 60 ? '#ffb3a0' : PALETTE.text;
    ctx.fillText(label, 1280 - lw + 2, 31);
    ctx.font = '600 15px ' + UI_FONT;
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'right';
    ctx.fillText('Score ' + state.score + '   Best ' + Math.max(best, state.score), 1268, 62);
    ctx.textAlign = 'left';
    ctx.font = 'italic 600 16px ' + FONT;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText(SCENES[state.scene].name, 24, 62);
  }

  function drawOverlay(title, lines, accent) {
    ctx.fillStyle = 'rgba(6,10,20,0.72)';
    ctx.fillRect(0, 0, 1280, 720);
    ctx.textAlign = 'center';
    ctx.font = '700 56px ' + FONT;
    ctx.fillStyle = accent || PALETTE.text;
    ctx.fillText(title, 640, 250);
    ctx.font = '20px ' + FONT;
    ctx.fillStyle = PALETTE.text;
    lines.forEach((line, i) => ctx.fillText(line, 640, 310 + i * 32));
    ctx.textAlign = 'left';
  }

  function draw(state, screen, best) {
    ctx.clearRect(0, 0, FIELD.width, FIELD.height);
    ctx.textBaseline = 'alphabetic';
    if (state.scene === 'cottage') paintCottage(state);
    else if (state.scene === 'cliff') paintCliff(state);
    else paintLamp(state);

    if (screen === SCREEN_TITLE) {
      drawOverlay('The Last Light of Wren Island', [
        'Nora, keeper’s apprentice, has one night to save the supply ship.',
        'Oil the lamp. Wind the crank. Light it before dawn.',
        '',
        'Click to walk, talk and take — click an item, then click where to use it.',
        'Click or press Space to begin.',
      ]);
      ctx.textAlign = 'center';
      ctx.font = '600 16px ' + UI_FONT;
      ctx.fillStyle = PALETTE.muted;
      ctx.fillText('A point-and-click adventure in three scenes · Best score ' + best, 640, 510);
      ctx.textAlign = 'left';
      return;
    }

    drawNora(state.player.x, SCENES[state.scene].floorY, state.player.facing, state.player.walking, state.player.bob, state.flags.lampLit);
    drawHotspotMarkers(state);
    drawDialogue(state);
    drawInventory(state);
    drawHud(state, best);

    if (screen === SCREEN_PAUSED) {
      drawOverlay('Paused', ['The night waits. Press P or click to carry on.']);
    } else if (screen === SCREEN_WON) {
      const secs = Math.max(0, Math.ceil(state.timeLeft));
      drawOverlay('The Light Lives Again!', [
        'The beam sweeps the bay — the supply ship turns away from the rocks.',
        'Dawn breaks over a safe harbour, and Marmalade purrs in triumph.',
        '',
        'Score ' + state.score + '  ·  ' + Math.floor(secs / 60) + ':' + String(secs % 60).padStart(2, '0') + ' to spare  ·  Best ' + Math.max(best, state.score),
        'Press Space to play again.',
      ], PALETTE.lampGlow);
    } else if (screen === SCREEN_LOST) {
      drawOverlay('Dawn Breaks Over Dark Rocks…', [
        'The ship is gone into the morning mist, and the lamp never woke.',
        'Keeper Bram would say: try again, and quicker this time.',
        '',
        'Score ' + state.score + '  ·  Best ' + Math.max(best, state.score),
        'Press Space to try again.',
      ], '#e07a5f');
    }
  }

  return { draw };
}
