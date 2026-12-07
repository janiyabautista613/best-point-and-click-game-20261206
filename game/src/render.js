// render.js — one job: everything drawn on top of the painted scene:
// hotspot markers, cursor labels, dialogue box, inventory strip, HUD
// and the win screen. It reads state; it never changes it.

import { VIEW, TITLE, SUBTITLE, HOTSPOTS, ITEMS } from './config.js';
import { currentObjective } from './state.js';
import { drawScene, drawItemIcon } from './art.js';
import { cursorLabel } from './puzzles.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawHotspotMarkers(ctx, state, t, hover) {
  for (const hotspot of Object.values(HOTSPOTS)) {
    // A hotspot is "done" once its story beat is spent.
    const done =
      (hotspot.id === 'chest' && state.chestOpen) ||
      (hotspot.id === 'lantern' && state.lanternLit) ||
      (hotspot.id === 'gate' && state.gateOpen);
    if (done) continue;
    const pulse = 0.6 + 0.4 * Math.sin(t * 2.4 + hotspot.x);
    const isHover = hover && hover.kind === 'hotspot' && hover.id === hotspot.id;
    const r = (isHover ? 16 : 11) + pulse * 3;
    const cy = hotspot.y - 20;
    ctx.fillStyle = isHover ? 'rgba(255, 214, 130, 0.95)' : `rgba(255, 214, 130, ${0.55 + 0.3 * pulse})`;
    ctx.beginPath();
    ctx.arc(hotspot.x, cy, r * 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = `rgba(255, 214, 130, ${0.5 + 0.4 * pulse})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(hotspot.x, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    // A small label above a hovered hotspot, so it reads as usable.
    if (isHover) {
      ctx.font = 'bold 17px Georgia, serif';
      const label = cursorLabel(state, hover);
      const w = ctx.measureText(label).width + 24;
      ctx.fillStyle = 'rgba(20, 14, 34, 0.88)';
      roundRect(ctx, hotspot.x - w / 2, cy - 58, w, 30, 8);
      ctx.fill();
      ctx.fillStyle = '#ffe9a8';
      ctx.textAlign = 'center';
      ctx.fillText(label, hotspot.x, cy - 37);
    }
  }
}

function drawDialogue(ctx, state) {
  const d = state.dialogue;
  if (!d) return;
  ctx.fillStyle = 'rgba(20, 14, 34, 0.92)';
  roundRect(ctx, 140, 470, 1000, 210, 14);
  ctx.fill();
  ctx.strokeStyle = '#c9a13a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffd876';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(d.speaker, 170, 508);
  ctx.fillStyle = '#f5ead0';
  ctx.font = '19px Georgia, serif';
  wrapText(ctx, d.text, 170, 540, 940, 26);
  if (d.choices) {
    d.choices.forEach((choice, i) => {
      const cy = 470 + 92 + i * 40 + 16;
      ctx.fillStyle = 'rgba(255, 214, 130, 0.12)';
      roundRect(ctx, 160, cy - 16, 960, 30, 8);
      ctx.fill();
      ctx.fillStyle = '#ffe9a8';
      ctx.font = '17px Georgia, serif';
      ctx.fillText(`› ${choice.label}`, 176, cy + 5);
    });
  } else {
    ctx.fillStyle = '#b8a888';
    ctx.font = 'italic 15px Georgia, serif';
    ctx.fillText('(click anywhere to continue)', 170, 650);
  }
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, cy);
}

function drawNarration(ctx, state) {
  if (state.dialogue) return;
  const text = state.toast && state.elapsed < state.toastUntil ? state.toast : state.narration;
  if (!text) return;
  ctx.font = 'italic 20px Georgia, serif';
  const w = Math.min(ctx.measureText(text).width + 36, 1100);
  ctx.fillStyle = 'rgba(20, 14, 34, 0.85)';
  roundRect(ctx, VIEW.width / 2 - w / 2, 652, w, 40, 10);
  ctx.fill();
  ctx.fillStyle = '#f5ead0';
  ctx.textAlign = 'center';
  ctx.fillText(text, VIEW.width / 2, 679);
}

function drawInventory(ctx, state) {
  // The strip: dark wood bar, two (or more) slots, names under icons.
  ctx.fillStyle = 'rgba(26, 18, 36, 0.95)';
  ctx.fillRect(0, 700, VIEW.width, 100);
  ctx.fillStyle = '#c9a13a';
  ctx.fillRect(0, 700, VIEW.width, 3);
  ctx.fillStyle = '#e8dcc0';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', 24, 730);
  ctx.fillStyle = '#b8a888';
  ctx.font = '14px Georgia, serif';
  ctx.fillText('click an item, then click where to use it  ·  keys 1–4 select', 24, 756);

  const slotW = 150;
  const startX = VIEW.width / 2 - (state.inventory.length * slotW) / 2;
  state.inventory.forEach((id, i) => {
    const sx = startX + i * slotW;
    const selected = state.selectedItem === id;
    ctx.fillStyle = selected ? 'rgba(255, 214, 130, 0.25)' : 'rgba(255, 255, 255, 0.07)';
    roundRect(ctx, sx, 708, 140, 84, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffd876' : '#6d5a49';
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.stroke();
    drawItemIcon(ctx, id, sx + 70, 736, 46);
    ctx.fillStyle = '#f5ead0';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${ITEMS[id].name} [${i + 1}]`, sx + 70, 784);
  });

  // Objective, right side of the strip.
  ctx.fillStyle = '#ffd876';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('✦ ' + currentObjective(state), VIEW.width - 24, 730);
  ctx.fillStyle = '#b8a888';
  ctx.font = '14px Georgia, serif';
  ctx.fillText(state.muted ? 'sound off (M)' : 'sound on (M)', VIEW.width - 24, 756);
}

function drawTitle(ctx, state) {
  if (state.elapsed > 14 && state.narration) return;
  const fade = state.elapsed < 1 ? state.elapsed : state.elapsed > 11 ? Math.max(0, 1 - (state.elapsed - 11) / 3) : 1;
  ctx.globalAlpha = fade;
  ctx.fillStyle = 'rgba(20, 14, 34, 0.55)';
  roundRect(ctx, VIEW.width / 2 - 330, 22, 660, 86, 12);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(TITLE, VIEW.width / 2, 60);
  ctx.fillStyle = '#e8dcc0';
  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillText(SUBTITLE, VIEW.width / 2, 88);
  ctx.globalAlpha = 1;
}

function drawWin(ctx, state, t) {
  ctx.fillStyle = 'rgba(20, 14, 34, 0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const glow = 0.7 + 0.3 * Math.sin(t * 2);
  ctx.fillStyle = `rgba(255, 214, 130, ${glow})`;
  ctx.font = 'bold 52px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('The Orchard Glows Again', VIEW.width / 2, 300);
  ctx.fillStyle = '#f5ead0';
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('Wren walks home under lantern-light —', VIEW.width / 2, 360);
  ctx.fillText('and Bramble gets the last of the honey.', VIEW.width / 2, 392);
  ctx.fillStyle = '#ffd876';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('✦  Click anywhere to play again  ✦', VIEW.width / 2, 470);
}

export function render(ctx, state, input, t) {
  drawScene(ctx, state, t);
  drawHotspotMarkers(ctx, state, t, input.hover);
  drawNarration(ctx, state);
  drawDialogue(ctx, state);
  drawInventory(ctx, state);
  drawTitle(ctx, state);
  if (state.won && !state.dialogue) drawWin(ctx, state, t);
  // Cursor label follows the mouse when hovering open ground with an item.
  if (input.hover && state.selectedItem && input.mouseX > 0) {
    const label = cursorLabel(state, input.hover);
    ctx.font = 'bold 16px Georgia, serif';
    const w = ctx.measureText(label).width + 22;
    ctx.fillStyle = 'rgba(20, 14, 34, 0.9)';
    roundRect(ctx, input.mouseX + 14, input.mouseY - 14, w, 28, 7);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.textAlign = 'left';
    ctx.fillText(label, input.mouseX + 25, input.mouseY + 6);
  }
}
