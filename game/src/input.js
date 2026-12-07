// input.js — one job: turning mouse and keyboard into walks and uses.
// It never decides puzzle outcomes; it queues a walk and hands the
// arrival to puzzles.js. Walking and using answer at once: click a
// hotspot and Wren walks there, then the action fires by itself.

import { VIEW, GROUND_Y, HOTSPOTS } from './config.js';
import { hitTest, hotspotWalkTarget, useHotspot } from './puzzles.js';

export function createInput(canvas, state) {
  const input = {
    mouseX: -1,
    mouseY: -1,
    hover: null,
    hoverIndex: -1,
  };

  function toGameCoords(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
      y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
    };
  }

  // Inventory strip geometry — shared with render.js by value, not import.
  function inventoryHit(x, y) {
    const stripY = 700;
    if (y < stripY + 8 || y > stripY + 84) return null;
    const slotW = 150;
    const startX = VIEW.width / 2 - (state.inventory.length * slotW) / 2;
    for (let i = 0; i < state.inventory.length; i++) {
      const sx = startX + i * slotW;
      if (x >= sx && x <= sx + 140) return state.inventory[i];
    }
    return null;
  }

  // Dialogue choice geometry — shared with render.js by value.
  function dialogueHit(x, y) {
    if (!state.dialogue || !state.dialogue.choices) return -1;
    const boxY = 470;
    for (let i = 0; i < state.dialogue.choices.length; i++) {
      const cy = boxY + 92 + i * 40;
      if (y >= cy - 16 && y <= cy + 16 && x >= 160 && x <= 1120) return i;
    }
    return -1;
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = toGameCoords(event);
    input.mouseX = p.x;
    input.mouseY = p.y;
    input.hover = hitTest(state, p.x, p.y);
  });

  canvas.addEventListener('click', (event) => {
    const p = toGameCoords(event);
    if (state.dialogue) {
      const choice = dialogueHit(p.x, p.y);
      if (choice >= 0) {
        const fn = state.dialogue.choices[choice].next;
        if (fn) fn();
      }
      return;
    }
    const item = inventoryHit(p.x, p.y);
    if (item) {
      state.selectedItem = state.selectedItem === item ? null : item;
      return;
    }
    const hit = hitTest(state, p.x, p.y);
    if (hit) {
      state.walkTarget = hotspotWalkTarget(hit.id);
      state.pendingAction = { kind: 'hotspot', hotspotId: hit.id };
      return;
    }
    // Clicked open ground: just walk there.
    state.walkTarget = Math.max(60, Math.min(VIEW.width - 60, p.x));
    state.pendingAction = null;
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') {
      event.preventDefault();
      const ids = Object.keys(HOTSPOTS);
      input.hoverIndex = (input.hoverIndex + 1) % ids.length;
      const id = ids[input.hoverIndex];
      state.walkTarget = hotspotWalkTarget(id);
      state.pendingAction = { kind: 'hotspot', hotspotId: id };
      input.hover = { kind: 'hotspot', id };
    } else if (event.key === 'Enter' && state.dialogue && state.dialogue.choices) {
      const fn = state.dialogue.choices[0].next;
      if (fn) fn();
    } else if (event.key === 'Escape') {
      state.dialogue = null;
      state.selectedItem = null;
      state.pendingAction = null;
      state.walkTarget = null;
    } else if (event.key === '1' || event.key === '2' || event.key === '3' || event.key === '4') {
      const i = Number(event.key) - 1;
      if (state.inventory[i]) {
        const id = state.inventory[i];
        state.selectedItem = state.selectedItem === id ? null : id;
      }
    } else if (event.key === 'm' || event.key === 'M') {
      state.muted = !state.muted;
    }
  });

  return input;
}

// Advance Wren toward her walk target; when she arrives, run the
// pending action. Called once per frame from main.js.
export function updateWalk(state, dt) {
  if (state.walkTarget === null) {
    state.moving = false;
    return;
  }
  const dx = state.walkTarget - state.wrenX;
  if (Math.abs(dx) < 6) {
    state.wrenX = state.walkTarget;
    state.walkTarget = null;
    state.moving = false;
    const action = state.pendingAction;
    state.pendingAction = null;
    if (action && action.kind === 'hotspot') useHotspot(state, action.hotspotId);
    return;
  }
  state.facing = dx > 0 ? 1 : -1;
  state.moving = true;
  state.walkPhase += dt * 9;
  state.wrenX += Math.sign(dx) * 300 * dt;
}
