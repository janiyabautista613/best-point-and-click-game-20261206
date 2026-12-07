// art.js — one job: painting. Every pixel of the scene is drawn here
// with canvas shapes and gradients: dusk sky, orchard, characters, items.
// No image files, no network — the art is code.

import { VIEW, GROUND_Y, HOTSPOTS } from './config.js';

// Soft deterministic sparkle so the scene shimmers without randomness per frame.
function star(ctx, x, y, r, twinkle) {
  ctx.globalAlpha = 0.55 + 0.45 * Math.sin(twinkle);
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

export function drawSky(ctx, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, 520);
  sky.addColorStop(0, '#1b1440');
  sky.addColorStop(0.55, '#4a2a63');
  sky.addColorStop(0.85, '#c96f3f');
  sky.addColorStop(1, '#e8a558');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, 540);

  // The moon — the scene's focal point, high and gold.
  const moon = ctx.createRadialGradient(640, 150, 10, 640, 150, 130);
  moon.addColorStop(0, 'rgba(255, 236, 170, 0.95)');
  moon.addColorStop(0.35, 'rgba(255, 214, 130, 0.55)');
  moon.addColorStop(1, 'rgba(255, 214, 130, 0)');
  ctx.fillStyle = moon;
  ctx.fillRect(480, 0, 320, 300);
  ctx.fillStyle = '#ffedbb';
  ctx.beginPath();
  ctx.arc(640, 150, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(214, 164, 90, 0.5)';
  ctx.beginPath();
  ctx.arc(616, 142, 9, 0, Math.PI * 2);
  ctx.arc(664, 152, 6, 0, Math.PI * 2);
  ctx.arc(640, 174, 5, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < 40; i++) {
    const x = (i * 173 + 41) % 1280;
    const y = (i * 97 + 23) % 300;
    star(ctx, x, y, 1 + (i % 3) * 0.6, t * 1.5 + i);
  }
}

function drawHill(ctx, y, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, y + 60);
  ctx.bezierCurveTo(300, y - 70, 700, y + 40, 1280, y - 20);
  ctx.lineTo(1280, 560);
  ctx.lineTo(0, 560);
  ctx.closePath();
  ctx.fill();
}

function drawTree(ctx, x, y, s, lit, t) {
  // Trunk
  ctx.strokeStyle = '#3a2418';
  ctx.lineWidth = 10 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + 8 * s, y - 70 * s, x - 4 * s, y - 130 * s);
  ctx.stroke();
  // Canopy: three overlapping painted blobs.
  const blobs = [[-46, -140, 52], [10, -165, 58], [52, -135, 46]];
  for (const [dx, dy, r] of blobs) {
    const g = ctx.createRadialGradient(x + dx * s, y + dy * s, r * 0.2, x + dx * s, y + dy * s, r * s);
    g.addColorStop(0, '#5d7a3a');
    g.addColorStop(1, '#2e4a22');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2);
    ctx.fill();
  }
  // Hanging lanterns on the branches.
  for (const [dx, dy] of [[-30, -95], [28, -110], [0, -80]]) {
    const lx = x + dx * s;
    const ly = y + dy * s;
    ctx.strokeStyle = '#2c1c10';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(lx, ly - 14 * s);
    ctx.lineTo(lx, ly);
    ctx.stroke();
    drawLanternGlow(ctx, lx, ly + 8 * s, 10 * s, lit, t);
  }
}

export function drawLanternGlow(ctx, x, y, r, lit, t) {
  if (lit) {
    const pulse = 0.75 + 0.25 * Math.sin(t * 2 + x);
    const g = ctx.createRadialGradient(x, y, 2, x, y, r * 4.2);
    g.addColorStop(0, `rgba(255, 205, 110, ${0.85 * pulse})`);
    g.addColorStop(1, 'rgba(255, 180, 80, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r * 4.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = lit ? '#ffd876' : '#5a4a3a';
  ctx.beginPath();
  ctx.ellipse(x, y, r * 0.75, r, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2c1c10';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#2c1c10';
  ctx.fillRect(x - r * 0.5, y - r * 1.25, r, r * 0.35);
}

function drawGate(ctx, open, t) {
  // Stone arch on the left, the way home.
  ctx.fillStyle = '#6d5a49';
  ctx.fillRect(38, 380, 26, 190);
  ctx.fillRect(116, 380, 26, 190);
  ctx.beginPath();
  ctx.arc(90, 382, 52, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#8a7561';
  ctx.beginPath();
  ctx.arc(90, 382, 40, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = open ? '#2a1f3d' : '#241a30';
  ctx.fillRect(64, 400, 52, 170);
  if (open) {
    ctx.fillStyle = 'rgba(255, 214, 130, 0.85)';
    ctx.beginPath();
    ctx.moveTo(64, 570);
    ctx.lineTo(116, 570);
    ctx.lineTo(116, 430);
    ctx.closePath();
    ctx.fill();
    // Golden light spilling out through the open gate.
    const g = ctx.createLinearGradient(64, 0, 220, 0);
    g.addColorStop(0, 'rgba(255, 205, 110, 0.45)');
    g.addColorStop(1, 'rgba(255, 205, 110, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(116, 430, 160, 140);
  } else {
    ctx.strokeStyle = '#171022';
    ctx.lineWidth = 5;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(70 + i * 13, 405);
      ctx.lineTo(70 + i * 13, 565);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(64, 460);
    ctx.lineTo(116, 460);
    ctx.stroke();
  }
}

function drawWell(ctx) {
  ctx.fillStyle = '#7a6a58';
  ctx.beginPath();
  ctx.ellipse(1120, 620, 62, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5d4e40';
  ctx.fillRect(1058, 585, 124, 38);
  ctx.fillStyle = '#171a2e';
  ctx.beginPath();
  ctx.ellipse(1120, 590, 50, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#4a3520';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(1066, 588);
  ctx.lineTo(1066, 500);
  ctx.moveTo(1174, 588);
  ctx.lineTo(1174, 500);
  ctx.stroke();
  ctx.fillStyle = '#a34a3a';
  ctx.beginPath();
  ctx.moveTo(1048, 505);
  ctx.lineTo(1192, 505);
  ctx.lineTo(1120, 462);
  ctx.closePath();
  ctx.fill();
}

function drawChest(ctx, open, t) {
  ctx.save();
  ctx.translate(960, 590);
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(-52, -34, 104, 62);
  ctx.fillStyle = '#8a5a2e';
  ctx.fillRect(-52, -34, 104, 12);
  ctx.strokeStyle = '#3a2410';
  ctx.lineWidth = 4;
  ctx.strokeRect(-52, -34, 104, 62);
  // Lid: closed, or swung open.
  ctx.fillStyle = '#7a4e28';
  ctx.beginPath();
  if (open) {
    ctx.moveTo(-52, -34);
    ctx.lineTo(-78, -78);
    ctx.lineTo(26, -78);
    ctx.lineTo(52, -34);
  } else {
    ctx.moveTo(-52, -34);
    ctx.quadraticCurveTo(0, -72, 52, -34);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Brass bands and lock.
  ctx.fillStyle = '#c9a13a';
  ctx.fillRect(-8, -34, 16, 62);
  if (!open) {
    ctx.beginPath();
    ctx.arc(0, -14, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#241505';
    ctx.beginPath();
    ctx.arc(0, -14, 4, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const g = ctx.createRadialGradient(0, -40, 2, 0, -40, 46);
    g.addColorStop(0, 'rgba(190, 230, 255, 0.9)');
    g.addColorStop(1, 'rgba(190, 230, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, -40, 46, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawLanternPost(ctx, lit, t) {
  const x = HOTSPOTS.lantern.x;
  const y = HOTSPOTS.lantern.y;
  ctx.strokeStyle = '#241a12';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, 560);
  ctx.lineTo(x, 380);
  ctx.quadraticCurveTo(x, 350, x + 34, 352);
  ctx.stroke();
  drawLanternGlow(ctx, x + 34, 372, 15, lit, t);
  if (!lit) {
    ctx.save();
    ctx.font = 'italic 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(20, 10, 30, 0.9)';
    ctx.shadowBlur = 5;
    ctx.fillStyle = '#eef2ff';
    ctx.fillText('cold and dark', x + 34, 438);
    ctx.restore();
  }
}

// Bramble the fox, sitting up and watching Wren. Reads by silhouette:
// big ears, russet coat, cream chest, huge tail curled around his paws.
export function drawFox(ctx, x, y, fed, t) {
  const bob = Math.sin(t * 2) * 2;
  ctx.save();
  ctx.translate(x, y + bob);
  // Tail curled around the body.
  ctx.fillStyle = '#b4502a';
  ctx.beginPath();
  ctx.ellipse(38, 8, 42, 20, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f5ead0';
  ctx.beginPath();
  ctx.ellipse(66, -6, 16, 12, -0.5, 0, Math.PI * 2);
  ctx.fill();
  // Body.
  ctx.fillStyle = '#c65a28';
  ctx.beginPath();
  ctx.ellipse(0, 0, 42, 52, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f5ead0';
  ctx.beginPath();
  ctx.ellipse(6, 8, 26, 36, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head.
  ctx.fillStyle = '#c65a28';
  ctx.beginPath();
  ctx.arc(4, -58, 30, 0, Math.PI * 2);
  ctx.fill();
  // Ears.
  ctx.beginPath();
  ctx.moveTo(-18, -76);
  ctx.lineTo(-26, -108);
  ctx.lineTo(-2, -86);
  ctx.closePath();
  ctx.moveTo(24, -78);
  ctx.lineTo(36, -106);
  ctx.lineTo(30, -80);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2c1410';
  ctx.beginPath();
  ctx.moveTo(-20, -82);
  ctx.lineTo(-25, -100);
  ctx.lineTo(-8, -86);
  ctx.closePath();
  ctx.moveTo(24, -82);
  ctx.lineTo(32, -98);
  ctx.lineTo(28, -82);
  ctx.closePath();
  ctx.fill();
  // Muzzle, nose, eyes.
  ctx.fillStyle = '#f5ead0';
  ctx.beginPath();
  ctx.ellipse(12, -46, 16, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241210';
  ctx.beginPath();
  ctx.arc(26, -48, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241210';
  ctx.beginPath();
  ctx.arc(-4, -64, 4, 0, Math.PI * 2);
  ctx.arc(16, -64, 4, 0, Math.PI * 2);
  ctx.fill();
  // Contented closed eyes once fed.
  if (fed) {
    ctx.strokeStyle = '#241210';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-4, -64, 6, Math.PI * 1.1, Math.PI * 1.9);
    ctx.arc(16, -64, 6, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  }
  // The rusty key, tucked in his paw until he gives it away.
  if (!fed) {
    ctx.strokeStyle = '#c9a13a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-30, 18, 7, 0, Math.PI * 2);
    ctx.moveTo(-24, 18);
    ctx.lineTo(-12, 18);
    ctx.moveTo(-16, 18);
    ctx.lineTo(-16, 26);
    ctx.moveTo(-12, 18);
    ctx.lineTo(-12, 26);
    ctx.stroke();
  }
  ctx.restore();
}

// Wren: small keeper in a red cloak and a wide-brim hat, built to read
// as a silhouette — cloak triangle, hat brim, lantern glow at her side.
export function drawWren(ctx, x, y, facing, walkPhase, moving) {
  const bob = moving ? Math.abs(Math.sin(walkPhase)) * 5 : Math.sin(0) * 0;
  const swing = moving ? Math.sin(walkPhase) * 10 : 0;
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(facing, 1);
  // Legs.
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -52);
  ctx.lineTo(-6 + swing, 0);
  ctx.moveTo(0, -52);
  ctx.lineTo(6 - swing, 0);
  ctx.stroke();
  // Cloak.
  ctx.fillStyle = '#a33327';
  ctx.beginPath();
  ctx.moveTo(0, -108);
  ctx.lineTo(-26, -46);
  ctx.quadraticCurveTo(0, -36, 26, -46);
  ctx.lineTo(0, -108);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7e241b';
  ctx.beginPath();
  ctx.moveTo(0, -108);
  ctx.lineTo(-26, -46);
  ctx.lineTo(-14, -46);
  ctx.lineTo(0, -96);
  ctx.closePath();
  ctx.fill();
  // Head and hat.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(4, -118, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5a3a22';
  ctx.beginPath();
  ctx.arc(-2, -128, 12, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#3a2418';
  ctx.beginPath();
  ctx.ellipse(2, -128, 26, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-8, -150, 20, 22);
  // Little hand-lantern, glowing warm.
  const g = ctx.createRadialGradient(24, -78, 2, 24, -78, 30);
  g.addColorStop(0, 'rgba(255, 205, 110, 0.8)');
  g.addColorStop(1, 'rgba(255, 205, 110, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(24, -78, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(10, -66);
  ctx.lineTo(24, -84);
  ctx.stroke();
  ctx.fillStyle = '#ffd876';
  ctx.beginPath();
  ctx.ellipse(24, -76, 6, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawScene(ctx, state, t) {
  drawSky(ctx, t);
  drawHill(ctx, 430, '#3a2e52');
  drawHill(ctx, 480, '#2c3a2e');
  drawTree(ctx, 180, 520, 1.0, state.lanternLit, t);
  drawTree(ctx, 480, 500, 0.8, state.lanternLit, t);
  drawTree(ctx, 830, 510, 0.9, state.lanternLit, t);
  drawTree(ctx, 1200, 500, 0.75, state.lanternLit, t);

  // The walking path.
  ctx.fillStyle = '#8a6a48';
  ctx.beginPath();
  ctx.moveTo(0, 600);
  ctx.bezierCurveTo(400, 570, 900, 620, 1280, 585);
  ctx.lineTo(1280, 700);
  ctx.lineTo(0, 700);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6d5236';
  for (let i = 0; i < 14; i++) {
    const x = 60 + i * 88;
    const y = 622 + ((i * 37) % 40);
    ctx.beginPath();
    ctx.ellipse(x, y, 26, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Foreground grass.
  ctx.fillStyle = '#22351e';
  ctx.fillRect(0, 700, VIEW.width, 100);

  drawGate(ctx, state.gateOpen, t);
  drawWell(ctx);
  drawChest(ctx, state.chestOpen, t);
  drawLanternPost(ctx, state.lanternLit, t);
  drawFox(ctx, HOTSPOTS.fox.x, HOTSPOTS.fox.y + 40, state.fedFox, t);
  drawWren(ctx, state.wrenX, state.wrenY, state.facing, state.walkPhase, state.moving);

  // Warm wash over everything once the lantern burns.
  if (state.lanternLit) {
    const g = ctx.createRadialGradient(674, 372, 20, 674, 372, 520);
    g.addColorStop(0, 'rgba(255, 200, 100, 0.22)');
    g.addColorStop(1, 'rgba(255, 200, 100, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }
}

// --- Inventory icons, drawn small and legible ---

export function drawItemIcon(ctx, id, x, y, size) {
  const s = size / 64;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (id === 'honey') {
    ctx.fillStyle = '#d98a1f';
    ctx.beginPath();
    ctx.ellipse(0, 8, 20, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2b64c';
    ctx.beginPath();
    ctx.ellipse(-6, 0, 10, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a5a2e';
    ctx.fillRect(-12, -24, 24, 10);
    ctx.fillStyle = '#e8dcc0';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('HONEY', 0, 14);
  } else if (id === 'map') {
    ctx.fillStyle = '#e8dcc0';
    ctx.beginPath();
    ctx.moveTo(-20, -18);
    ctx.lineTo(20, -14);
    ctx.lineTo(16, 20);
    ctx.lineTo(-18, 16);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#8a6a48';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = '#a33327';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-12, -8);
    ctx.lineTo(12, 4);
    ctx.moveTo(10, -10);
    ctx.lineTo(-8, 10);
    ctx.stroke();
    ctx.fillStyle = '#a33327';
    ctx.beginPath();
    ctx.arc(10, 8, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'key') {
    ctx.strokeStyle = '#c9a13a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(-8, 0, 11, 0, Math.PI * 2);
    ctx.moveTo(3, 0);
    ctx.lineTo(22, 0);
    ctx.moveTo(16, 0);
    ctx.lineTo(16, 10);
    ctx.moveTo(22, 0);
    ctx.lineTo(22, 10);
    ctx.stroke();
  } else if (id === 'seed') {
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 24);
    g.addColorStop(0, 'rgba(190, 230, 255, 0.95)');
    g.addColorStop(1, 'rgba(190, 230, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#bfe6ff';
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 14, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5a8ab0';
    ctx.beginPath();
    ctx.arc(0, -4, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
