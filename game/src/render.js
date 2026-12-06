// Painting for The Last Light of Wren Island: every scene, the character,
// the clockwork cat, the hotspots, and the HUD (dialogue bar, inventory
// strip, dawn timer) are drawn on one canvas. No images are loaded — all
// art is canvas vector painting, so the game runs with no network request.

import { CANVAS_W, CANVAS_H, SCENES, ITEMS } from './scenes.js';

const SCENE_H = 640;
const DIALOGUE_Y = 648;
const INVENTORY_Y = 732;

// Deterministic star placement: the same seed paints the same sky.
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function skyGradient(ctx, top, mid, low) {
  const g = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  g.addColorStop(0, top);
  g.addColorStop(0.55, mid);
  g.addColorStop(1, low);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_W, SCENE_H);
}

function drawStars(ctx, seed, count, t) {
  const rand = mulberry32(seed);
  for (let i = 0; i < count; i++) {
    const x = rand() * CANVAS_W;
    const y = rand() * 260;
    const tw = 0.35 + 0.45 * Math.abs(Math.sin(t / 900 + i));
    ctx.globalAlpha = tw;
    ctx.fillStyle = '#ffe9b0';
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
}

function drawSea(ctx, y, h, t) {
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#1d3355');
  g.addColorStop(1, '#0e1830');
  ctx.fillStyle = g;
  ctx.fillRect(0, y, CANVAS_W, h);
  ctx.strokeStyle = 'rgba(180, 210, 255, 0.25)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const wy = y + 14 + i * 16;
    ctx.beginPath();
    for (let x = 0; x <= CANVAS_W; x += 40) {
      const yy = wy + Math.sin(x / 90 + t / 700 + i * 2) * 3;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
}

// --- Nora, the lighthouse keeper's apprentice. Drawn as a small painted
// figure: teal cloak, dark hair, a warm lantern glow at her side. ---
export function drawNora(ctx, x, y, scale, facing) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * scale, scale);
  // Lantern glow behind her.
  const glow = ctx.createRadialGradient(14, -46, 4, 14, -46, 46);
  glow.addColorStop(0, 'rgba(255, 190, 90, 0.55)');
  glow.addColorStop(1, 'rgba(255, 190, 90, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(14, -46, 46, 0, Math.PI * 2);
  ctx.fill();
  // Cloak.
  ctx.fillStyle = '#2e6f6a';
  ctx.beginPath();
  ctx.moveTo(-16, 0);
  ctx.quadraticCurveTo(-20, -52, 0, -58);
  ctx.quadraticCurveTo(20, -52, 16, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#255954';
  ctx.beginPath();
  ctx.moveTo(-16, 0);
  ctx.lineTo(16, 0);
  ctx.lineTo(10, -14);
  ctx.lineTo(-10, -14);
  ctx.closePath();
  ctx.fill();
  // Head and hair.
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(0, -68, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2a1e';
  ctx.beginPath();
  ctx.arc(0, -70, 11, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-11, -72, 4, 22);
  // Pocket lantern in hand.
  ctx.strokeStyle = '#8a6a2f';
  ctx.lineWidth = 2;
  ctx.strokeRect(10, -52, 10, 14);
  ctx.fillStyle = '#ffd97a';
  ctx.fillRect(12, -50, 6, 10);
  ctx.restore();
}

// --- Bramble, the clockwork cat: brass body, glowing eyes, a keyhole
// in his side and a tail that curls when he is happy. ---
export function drawBramble(ctx, x, y, t, fed) {
  ctx.save();
  ctx.translate(x, y);
  const purr = fed ? Math.sin(t / 180) * 2 : 0;
  // Tail.
  ctx.strokeStyle = '#b08d3e';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-34, -8 + purr);
  ctx.quadraticCurveTo(-58, -30, -44, -52 + purr);
  ctx.stroke();
  // Body.
  ctx.fillStyle = '#c9a44a';
  ctx.beginPath();
  ctx.ellipse(0, -16, 36, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a8852f';
  ctx.beginPath();
  ctx.ellipse(0, -8, 30, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head.
  ctx.fillStyle = '#c9a44a';
  ctx.beginPath();
  ctx.arc(30, -30, 16, 0, Math.PI * 2);
  ctx.fill();
  // Ears.
  ctx.beginPath();
  ctx.moveTo(18, -40);
  ctx.lineTo(22, -54);
  ctx.lineTo(30, -42);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(32, -44);
  ctx.lineTo(40, -56);
  ctx.lineTo(44, -40);
  ctx.closePath();
  ctx.fill();
  // Glowing eyes.
  const glow = fed ? '#9fe08a' : '#ffd97a';
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(25, -32, 3, 0, Math.PI * 2);
  ctx.arc(35, -32, 3, 0, Math.PI * 2);
  ctx.fill();
  // Keyhole in his side.
  ctx.fillStyle = '#5e4514';
  ctx.beginPath();
  ctx.arc(-4, -18, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-5, -18, 2, 7);
  // Little brass legs.
  ctx.fillStyle = '#a8852f';
  ctx.fillRect(-26, -6, 8, 8);
  ctx.fillRect(14, -6, 8, 8);
  ctx.restore();
}

function drawHotspotGlow(ctx, hs, t, hovered) {
  const pulse = 0.35 + 0.25 * Math.sin(t / 450);
  ctx.save();
  ctx.strokeStyle = hovered ? '#ffd97a' : `rgba(255, 217, 122, ${pulse})`;
  ctx.lineWidth = hovered ? 3 : 2;
  ctx.setLineDash([8, 6]);
  ctx.lineDashOffset = -t / 60;
  roundRect(ctx, hs.x, hs.y, hs.w, hs.h, 12);
  ctx.stroke();
  ctx.setLineDash([]);
  // Three sparkles above the hotspot so it reads as usable at a glance.
  ctx.fillStyle = hovered ? '#ffe9b0' : `rgba(255, 233, 176, ${0.5 + pulse})`;
  const sx = hs.x + hs.w / 2;
  ctx.beginPath();
  ctx.arc(sx - 18, hs.y - 10, 3, 0, Math.PI * 2);
  ctx.arc(sx, hs.y - 16, 4, 0, Math.PI * 2);
  ctx.arc(sx + 18, hs.y - 10, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// --- Scene paintings. Each fills the 1280x640 scene area. ---

function paintCottage(ctx, state, t) {
  // Warm plaster wall and plank floor.
  ctx.fillStyle = '#7a5233';
  ctx.fillRect(0, 0, CANVAS_W, 430);
  ctx.fillStyle = '#5e3d24';
  ctx.fillRect(0, 430, CANVAS_W, 210);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let y = 450; y < SCENE_H; y += 34) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(CANVAS_W, y);
    ctx.stroke();
  }
  // Rug.
  ctx.fillStyle = '#8e3b3b';
  roundRect(ctx, 480, 520, 320, 80, 10);
  ctx.fill();
  ctx.strokeStyle = '#d9b380';
  ctx.lineWidth = 3;
  roundRect(ctx, 492, 530, 296, 60, 8);
  ctx.stroke();
  // Window with the dark sea beyond (the sea is clipped to the pane so
  // it never spills across the wall).
  ctx.fillStyle = '#2a1a12';
  roundRect(ctx, 290, 110, 220, 170, 8);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.rect(300, 120, 200, 150);
  ctx.clip();
  drawSea(ctx, 120, 160, t);
  ctx.restore();
  ctx.fillStyle = '#ffd97a';
  ctx.fillRect(392, 150, 6, 6);
  ctx.fillRect(430, 180, 5, 5);
  ctx.strokeStyle = '#2a1a12';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(400, 110);
  ctx.lineTo(400, 280);
  ctx.moveTo(290, 195);
  ctx.lineTo(510, 195);
  ctx.stroke();
  // Pantry.
  ctx.fillStyle = '#4a2f1c';
  roundRect(ctx, 90, 180, 150, 220, 6);
  ctx.fill();
  ctx.fillStyle = '#6b4426';
  ctx.fillRect(104, 194, 122, 80);
  ctx.fillRect(104, 290, 122, 80);
  ctx.fillStyle = '#d9b380';
  ctx.beginPath();
  ctx.arc(165, 230, 8, 0, Math.PI * 2);
  ctx.fill();
  // Cupboard.
  ctx.fillStyle = '#54371f';
  roundRect(ctx, 1040, 150, 160, 200, 6);
  ctx.fill();
  ctx.strokeStyle = '#2a1a12';
  ctx.lineWidth = 3;
  ctx.strokeRect(1052, 162, 136, 80);
  ctx.strokeRect(1052, 254, 136, 80);
  // Door.
  ctx.fillStyle = '#3d2716';
  roundRect(ctx, 880, 220, 130, 320, 60);
  ctx.fill();
  ctx.fillStyle = '#c9a44a';
  ctx.beginPath();
  ctx.arc(990, 380, 7, 0, Math.PI * 2);
  ctx.fill();
  // Hanging lamp glow.
  const glow = ctx.createRadialGradient(640, 90, 10, 640, 90, 260);
  glow.addColorStop(0, 'rgba(255, 190, 90, 0.28)');
  glow.addColorStop(1, 'rgba(255, 190, 90, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(380, 0, 520, 360);
  // Bramble on his cushion.
  ctx.fillStyle = '#7a2f2f';
  ctx.beginPath();
  ctx.ellipse(655, 570, 110, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  drawBramble(ctx, 655, 568, t, state.flags.fedCat);
  // Nora.
  drawNora(ctx, state.nora.x, state.nora.y, 1.15, state.nora.facing);
}

function paintCliff(ctx, state, t) {
  skyGradient(ctx, '#141a38', '#4a2c4e', '#c96f3f');
  drawStars(ctx, 11, 60, t);
  // Moon.
  ctx.fillStyle = '#f2e6c8';
  ctx.beginPath();
  ctx.arc(1080, 90, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9cba6';
  ctx.beginPath();
  ctx.arc(1070, 82, 8, 0, Math.PI * 2);
  ctx.arc(1092, 100, 6, 0, Math.PI * 2);
  ctx.fill();
  drawSea(ctx, 300, 130, t);
  // Distant ship lights.
  ctx.fillStyle = '#ffd97a';
  ctx.fillRect(760, 330, 5, 5);
  ctx.fillRect(800, 322, 4, 4);
  // Cliff and path.
  ctx.fillStyle = '#232a1e';
  ctx.beginPath();
  ctx.moveTo(0, 430);
  ctx.quadraticCurveTo(320, 380, 640, 430);
  ctx.quadraticCurveTo(960, 480, 1280, 430);
  ctx.lineTo(1280, SCENE_H);
  ctx.lineTo(0, SCENE_H);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3a3324';
  ctx.beginPath();
  ctx.moveTo(420, SCENE_H);
  ctx.quadraticCurveTo(560, 470, 760, 460);
  ctx.quadraticCurveTo(900, 470, 980, SCENE_H);
  ctx.closePath();
  ctx.fill();
  // Lamp room tower.
  ctx.fillStyle = '#4a4038';
  ctx.fillRect(980, 180, 150, 360);
  ctx.fillStyle = '#5d5142';
  ctx.fillRect(970, 160, 170, 30);
  ctx.fillStyle = '#ffd97a';
  ctx.fillRect(1000, 120, 110, 44);
  ctx.fillStyle = '#2a2118';
  ctx.fillRect(1000, 120, 110, 10);
  // Tower door.
  ctx.fillStyle = '#2e2114';
  roundRect(ctx, 1010, 400, 90, 140, 40);
  ctx.fill();
  ctx.fillStyle = '#c9a44a';
  ctx.beginPath();
  ctx.arc(1082, 470, 6, 0, Math.PI * 2);
  ctx.fill();
  // Supply crate.
  ctx.fillStyle = '#7a5a34';
  ctx.fillRect(180, 470, 190, 100);
  ctx.fillStyle = '#8a6a40';
  ctx.fillRect(180, 470, 190, 18);
  ctx.strokeStyle = '#4a3419';
  ctx.lineWidth = 3;
  ctx.strokeRect(180, 470, 190, 100);
  ctx.beginPath();
  ctx.moveTo(180, 470);
  ctx.lineTo(370, 570);
  ctx.moveTo(370, 470);
  ctx.lineTo(180, 570);
  ctx.stroke();
  // Signpost.
  ctx.fillStyle = '#4a3419';
  ctx.fillRect(108, 330, 14, 210);
  ctx.fillRect(60, 300, 110, 40);
  // Gull on a rock.
  ctx.fillStyle = '#3a3a3a';
  ctx.beginPath();
  ctx.ellipse(690, 220, 70, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e8e8';
  ctx.beginPath();
  ctx.ellipse(690, 196, 34, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(716, 178, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8a13a';
  ctx.beginPath();
  ctx.moveTo(726, 178);
  ctx.lineTo(740, 182);
  ctx.lineTo(726, 186);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(720, 176, 2, 0, Math.PI * 2);
  ctx.fill();
  // Nora.
  drawNora(ctx, state.nora.x, state.nora.y, 1.15, state.nora.facing);
}

function paintLamp(ctx, state, t) {
  ctx.fillStyle = '#1c2233';
  ctx.fillRect(0, 0, CANVAS_W, SCENE_H);
  // Round window with the night sea (clipped to the round pane).
  ctx.fillStyle = '#0e1830';
  ctx.beginPath();
  ctx.arc(260, 205, 105, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.arc(260, 205, 105, 0, Math.PI * 2);
  ctx.clip();
  drawSea(ctx, 100, 210, t);
  ctx.restore();
  ctx.strokeStyle = '#4a4038';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(260, 205, 105, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(260, 100);
  ctx.lineTo(260, 310);
  ctx.moveTo(155, 205);
  ctx.lineTo(365, 205);
  ctx.stroke();
  // Floor.
  ctx.fillStyle = '#2e2620';
  ctx.fillRect(0, 520, CANVAS_W, 120);
  // The great lamp.
  const lit = state.flags.lampLit;
  const beam = ctx.createLinearGradient(650, 240, 1280, 180);
  if (lit) {
    beam.addColorStop(0, 'rgba(255, 220, 130, 0.75)');
    beam.addColorStop(1, 'rgba(255, 220, 130, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(650, 200);
    ctx.lineTo(1280, 60);
    ctx.lineTo(1280, 340);
    ctx.closePath();
    ctx.fill();
  }
  // Lamp pedestal and brass body.
  ctx.fillStyle = '#6b5a34';
  ctx.fillRect(590, 480, 120, 40);
  ctx.fillStyle = '#c9a44a';
  ctx.fillRect(610, 300, 80, 180);
  ctx.fillStyle = '#8a6a2f';
  ctx.fillRect(610, 300, 80, 14);
  // Glass and prisms.
  ctx.fillStyle = lit ? 'rgba(255, 230, 150, 0.95)' : 'rgba(160, 180, 210, 0.35)';
  roundRect(ctx, 610, 180, 80, 120, 20);
  ctx.fill();
  ctx.strokeStyle = '#8a6a2f';
  ctx.lineWidth = 4;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(630 + i * 18, 180);
    ctx.lineTo(630 + i * 18, 300);
    ctx.stroke();
  }
  // Flame.
  if (lit) {
    const flick = Math.sin(t / 90) * 6;
    ctx.fillStyle = '#ff9d2e';
    ctx.beginPath();
    ctx.moveTo(650, 250);
    ctx.quadraticCurveTo(636 + flick, 210, 650, 190);
    ctx.quadraticCurveTo(664 - flick, 210, 650, 250);
    ctx.fill();
  }
  // Crank wheel.
  ctx.strokeStyle = '#b08d3e';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(955, 485, 48, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(955, 485);
  ctx.lineTo(955 + 48 * Math.cos(t / 900), 485 + 48 * Math.sin(t / 900));
  ctx.stroke();
  ctx.fillStyle = '#8a6a2f';
  ctx.beginPath();
  ctx.arc(955, 485, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a4038';
  ctx.fillRect(940, 540, 30, 60);
  // Logbook on its stand.
  ctx.fillStyle = '#5d3a22';
  ctx.fillRect(150, 500, 180, 90);
  ctx.fillStyle = '#f2e6c8';
  ctx.fillRect(170, 480, 140, 34);
  ctx.strokeStyle = '#8a6a40';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(180, 492);
  ctx.lineTo(300, 492);
  ctx.moveTo(180, 502);
  ctx.lineTo(280, 502);
  ctx.stroke();
  // Warm glow when lit.
  if (lit) {
    const glow = ctx.createRadialGradient(650, 240, 20, 650, 240, 420);
    glow.addColorStop(0, 'rgba(255, 210, 120, 0.25)');
    glow.addColorStop(1, 'rgba(255, 210, 120, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(200, 0, 900, 640);
  }
  drawNora(ctx, state.nora.x, state.nora.y, 1.15, state.nora.facing);
}

function paintTitle(ctx, t) {
  skyGradient(ctx, '#10142a', '#3a2350', '#c96f3f');
  drawStars(ctx, 7, 90, t);
  drawSea(ctx, 470, 170, t);
  // Island silhouette with the lighthouse.
  ctx.fillStyle = '#141a1e';
  ctx.beginPath();
  ctx.moveTo(0, 640);
  ctx.quadraticCurveTo(300, 420, 640, 470);
  ctx.quadraticCurveTo(980, 520, 1280, 460);
  ctx.lineTo(1280, 640);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1e2420';
  ctx.fillRect(880, 300, 70, 170);
  ctx.fillStyle = '#ffd97a';
  ctx.fillRect(890, 270, 50, 34);
  // Title text.
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('The Last Light', CANVAS_W / 2, 180);
  ctx.fillText('of Wren Island', CANVAS_W / 2, 250);
  ctx.fillStyle = '#f2e6c8';
  ctx.font = 'italic 26px Georgia, serif';
  ctx.fillText('A point-and-click tale of one lamp, one cat, and one night.', CANVAS_W / 2, 310);
  ctx.font = '20px Georgia, serif';
  ctx.fillStyle = `rgba(255, 233, 176, ${0.6 + 0.4 * Math.sin(t / 500)})`;
  ctx.fillText('Click anywhere to begin', CANVAS_W / 2, 580);
  ctx.textAlign = 'left';
}

function paintWin(ctx, t) {
  skyGradient(ctx, '#2a3a6e', '#c96f3f', '#ffd97a');
  drawSea(ctx, 420, 220, t);
  // The lit beam sweeping the dawn.
  ctx.fillStyle = 'rgba(255, 230, 150, 0.5)';
  ctx.beginPath();
  ctx.moveTo(880, 300);
  ctx.lineTo(1280, 120);
  ctx.lineTo(1280, 420);
  ctx.closePath();
  ctx.fill();
  // Island and lighthouse.
  ctx.fillStyle = '#1e2420';
  ctx.beginPath();
  ctx.moveTo(0, 640);
  ctx.quadraticCurveTo(400, 480, 800, 520);
  ctx.quadraticCurveTo(1100, 560, 1280, 500);
  ctx.lineTo(1280, 640);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2a2a26';
  ctx.fillRect(880, 300, 70, 170);
  ctx.fillStyle = '#fff3c8';
  ctx.fillRect(890, 270, 50, 34);
  // The ship, close now.
  ctx.fillStyle = '#20242e';
  ctx.fillRect(180, 480, 220, 50);
  ctx.fillRect(260, 430, 20, 50);
  ctx.fillStyle = '#ffd97a';
  ctx.fillRect(300, 440, 40, 26);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff3c8';
  ctx.font = 'bold 52px Georgia, serif';
  ctx.fillText('The light is lit — the ship is saved!', CANVAS_W / 2, 150);
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText('Dawn breaks over Wren Island. Click anywhere to play again.', CANVAS_W / 2, 200);
  ctx.textAlign = 'left';
}

function paintLose(ctx, t) {
  skyGradient(ctx, '#3a3a44', '#6e6258', '#9a8a76');
  drawSea(ctx, 460, 180, t);
  ctx.fillStyle = '#141a1e';
  ctx.beginPath();
  ctx.moveTo(0, 640);
  ctx.quadraticCurveTo(400, 480, 800, 520);
  ctx.lineTo(1280, 500);
  ctx.lineTo(1280, 640);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2a2a26';
  ctx.fillRect(880, 300, 70, 170);
  ctx.fillStyle = '#3a3a3a';
  ctx.fillRect(890, 270, 50, 34);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f2e6c8';
  ctx.font = 'bold 48px Georgia, serif';
  ctx.fillText('Dawn broke over a dark lamp', CANVAS_W / 2, 170);
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText('The ship turned back... but tonight is not over yet.', CANVAS_W / 2, 220);
  ctx.fillText('Click anywhere to try again.', CANVAS_W / 2, 580);
  ctx.textAlign = 'left';
}

// --- Item icons for the inventory strip. ---

function drawItemIcon(ctx, icon, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  if (icon === 'letter') {
    ctx.fillStyle = '#f2e6c8';
    ctx.fillRect(-s / 2, -s / 3, s, s * 0.66);
    ctx.strokeStyle = '#8a6a40';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-s / 3, -s / 6);
    ctx.lineTo(s / 3, -s / 6);
    ctx.moveTo(-s / 3, 0);
    ctx.lineTo(s / 6, 0);
    ctx.moveTo(-s / 3, s / 6);
    ctx.lineTo(0, s / 6);
    ctx.stroke();
  } else if (icon === 'lantern') {
    ctx.fillStyle = '#ffd97a';
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8a6a2f';
    ctx.lineWidth = 2;
    ctx.strokeRect(-s * 0.3, -s * 0.32, s * 0.6, s * 0.64);
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.32);
    ctx.lineTo(0, -s * 0.45);
    ctx.stroke();
  } else if (icon === 'fish') {
    ctx.fillStyle = '#b8c8d8';
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 0.34, s * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(s * 0.3, 0);
    ctx.lineTo(s * 0.5, -s * 0.16);
    ctx.lineTo(s * 0.5, s * 0.16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(-s * 0.18, -s * 0.04, 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (icon === 'matches') {
    ctx.fillStyle = '#a33b2e';
    ctx.fillRect(-s * 0.32, -s * 0.2, s * 0.64, s * 0.4);
    ctx.fillStyle = '#e8d8a8';
    ctx.fillRect(-s * 0.32, -s * 0.2, s * 0.64, s * 0.12);
    ctx.strokeStyle = '#f2e6c8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-s * 0.2, s * 0.28);
    ctx.lineTo(-s * 0.2, s * 0.42);
    ctx.moveTo(0, s * 0.28);
    ctx.lineTo(0, s * 0.42);
    ctx.stroke();
  } else if (icon === 'key') {
    ctx.strokeStyle = '#c9a44a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-s * 0.16, 0, s * 0.16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(s * 0.42, 0);
    ctx.moveTo(s * 0.28, 0);
    ctx.lineTo(s * 0.28, s * 0.14);
    ctx.moveTo(s * 0.42, 0);
    ctx.lineTo(s * 0.42, s * 0.14);
    ctx.stroke();
  } else if (icon === 'oil') {
    ctx.fillStyle = '#7a5a34';
    ctx.fillRect(-s * 0.3, -s * 0.25, s * 0.6, s * 0.5);
    ctx.fillStyle = '#5e4514';
    ctx.fillRect(-s * 0.1, -s * 0.42, s * 0.2, s * 0.2);
    ctx.fillStyle = '#ffd97a';
    ctx.font = `bold ${Math.round(s * 0.3)}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.fillText('OIL', 0, s * 0.14);
  }
  ctx.restore();
}

// --- Text wrapping for the dialogue bar. ---

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, 2);
}

// --- The HUD: dawn timer, dialogue bar, inventory strip, hover label. ---

function drawHUD(ctx, state) {
  // Dawn timer: a thin strip at the top that fills as dawn approaches.
  const dawn = state.dawn;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.fillRect(0, 0, CANVAS_W, 22);
  const dg = ctx.createLinearGradient(0, 0, CANVAS_W, 0);
  dg.addColorStop(0, '#2a3a6e');
  dg.addColorStop(1, '#e8a13a');
  ctx.fillStyle = dg;
  ctx.fillRect(0, 0, CANVAS_W * dawn, 22);
  ctx.fillStyle = '#f2e6c8';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('DAWN', 10, 16);
  ctx.textAlign = 'right';
  ctx.fillText('The ship comes at dawn', CANVAS_W - 10, 16);
  ctx.textAlign = 'left';

  // Dialogue bar.
  ctx.fillStyle = 'rgba(10, 12, 26, 0.92)';
  roundRect(ctx, 20, DIALOGUE_Y, CANVAS_W - 40, 76, 10);
  ctx.fill();
  ctx.strokeStyle = '#8a6a40';
  ctx.lineWidth = 2;
  roundRect(ctx, 20, DIALOGUE_Y, CANVAS_W - 40, 76, 10);
  ctx.stroke();
  const d = state.dialogue;
  if (d) {
    ctx.fillStyle = '#ffd97a';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.fillText(d.speaker, 40, DIALOGUE_Y + 24);
    ctx.fillStyle = '#f2e6c8';
    ctx.font = '19px Georgia, serif';
    const lines = wrapText(ctx, d.text, CANVAS_W - 90);
    lines.forEach((line, i) => ctx.fillText(line, 40, DIALOGUE_Y + 50 + i * 22));
  } else {
    ctx.fillStyle = '#8a8aa0';
    ctx.font = 'italic 17px Georgia, serif';
    ctx.fillText('Click something — the cottage, the cat, the door. The night will not wait.', 40, DIALOGUE_Y + 44);
  }

  // Inventory strip.
  ctx.fillStyle = 'rgba(10, 12, 26, 0.92)';
  roundRect(ctx, 20, INVENTORY_Y, CANVAS_W - 40, 60, 10);
  ctx.fill();
  ctx.strokeStyle = '#8a6a40';
  ctx.lineWidth = 2;
  roundRect(ctx, 20, INVENTORY_Y, CANVAS_W - 40, 60, 10);
  ctx.stroke();
  ctx.fillStyle = '#8a8aa0';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('SATCHEL', 36, INVENTORY_Y + 36);
  let sx = 130;
  for (const itemId of state.inventory) {
    const item = ITEMS[itemId];
    if (!item) continue;
    const selected = state.selected === itemId;
    ctx.fillStyle = selected ? 'rgba(255, 217, 122, 0.35)' : 'rgba(255, 255, 255, 0.08)';
    roundRect(ctx, sx, INVENTORY_Y + 8, 44, 44, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffd97a' : '#5a5a70';
    ctx.lineWidth = selected ? 3 : 1;
    roundRect(ctx, sx, INVENTORY_Y + 8, 44, 44, 8);
    ctx.stroke();
    drawItemIcon(ctx, item.icon, sx + 22, INVENTORY_Y + 30, 34);
    ctx.fillStyle = '#f2e6c8';
    ctx.font = '13px Georgia, serif';
    ctx.fillText(item.name, sx + 52, INVENTORY_Y + 36);
    sx += 52 + ctx.measureText(item.name).width + 22;
  }
  // Mute / pause hints at the right.
  ctx.fillStyle = '#8a8aa0';
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(`M ${state.muted ? 'muted' : 'sound'} · P pause`, CANVAS_W - 36, INVENTORY_Y + 36);
  ctx.textAlign = 'left';

  // Hover label near the cursor.
  if (state.hover) {
    const hs = state.hover;
    ctx.font = 'bold 16px Georgia, serif';
    const w = ctx.measureText(hs.label).width + 20;
    let lx = Math.min(state.mouse.x + 14, CANVAS_W - w - 8);
    let ly = Math.max(state.mouse.y - 34, 26);
    ctx.fillStyle = 'rgba(10, 12, 26, 0.9)';
    roundRect(ctx, lx, ly, w, 26, 6);
    ctx.fill();
    ctx.fillStyle = '#ffd97a';
    ctx.fillText(hs.label, lx + 10, ly + 18);
  }
}

// --- The main draw entry: one frame of the game. ---

export function draw(state, ctx, t) {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  const scene = state.scene;
  if (scene === 'title') {
    paintTitle(ctx, t);
    return;
  }
  if (scene === 'win') {
    paintWin(ctx, t);
    drawHUD(ctx, state);
    return;
  }
  if (scene === 'lose') {
    paintLose(ctx, t);
    drawHUD(ctx, state);
    return;
  }
  const def = SCENES[scene];
  if (!def) return;
  if (scene === 'cottage') paintCottage(ctx, state, t);
  else if (scene === 'cliff') paintCliff(ctx, state, t);
  else if (scene === 'lamp') paintLamp(ctx, state, t);
  // Hotspot glows, then the HUD on top.
  for (const hs of def.hotspots) {
    const hovered = state.hover && state.hover.id === hs.id;
    drawHotspotGlow(ctx, hs, t, hovered);
  }
  drawHUD(ctx, state);
}
