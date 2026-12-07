// state.js — one job: the game's mutable state, and nothing else.
// Every flag the NPC remembers and every item in the pocket lives here.

import { ITEMS } from './config.js';

export function createState() {
  return {
    // Where Wren stands and where she is walking to (null = standing still).
    wrenX: 640,
    wrenY: 640,
    walkTarget: null,
    facing: 1, // 1 = right, -1 = left
    walkPhase: 0,
    moving: false,

    // The pending action: once Wren arrives, puzzles.js runs it.
    pendingAction: null, // { kind: 'hotspot'|'use', hotspotId, itemId }
    selectedItem: null, // inventory id, or null

    // Story flags — Bramble remembers every one of these.
    talkedFox: false,
    fedFox: false,
    chestOpen: false,
    lanternLit: false,
    gateOpen: false,
    won: false,
    wishesMade: 0,

    // Inventory: two objects at the start, as the tale demands.
    inventory: [ITEMS.honey.id, ITEMS.map.id],

    // Dialogue box: { speaker, text, choices: [{label, next}] } or null.
    dialogue: null,
    // The line shown under the scene while no dialogue is open.
    narration: '',
    // Toast line for wrong moves and hints.
    toast: '',
    toastUntil: 0,

    muted: false,
    elapsed: 0,
  };
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function giveItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

export function takeItem(state, id) {
  state.inventory = state.inventory.filter((item) => item !== id);
}

export function currentObjective(state) {
  if (state.won) return 'The orchard glows again.';
  if (state.lanternLit) return 'The lantern burns! Open the orchard gate.';
  if (hasItem(state, 'seed')) return 'Plant the Moonseed in the dark lantern.';
  if (state.fedFox) return 'Bramble gave you a key — try it on the seed chest.';
  return 'Find a way to light the dark lantern.';
}
