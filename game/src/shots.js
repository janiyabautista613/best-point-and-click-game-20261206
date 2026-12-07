// shots.js — one job: the maker's screenshot states.
// Each named shot puts the game in one fixed, readable moment so the
// screenshots are real renders of the game's own code, never staged
// images. Normal play never calls this module's states.

import { LINES } from './config.js';
import { openFoxDialogue } from './dialogue.js';

export function applyShot(state, name) {
  if (name === 'start') {
    // Cover: the whole scene at first light — Wren mid-path, the fox
    // waiting, hotspots sparkling, the opening line on screen.
    state.wrenX = 560;
    state.narration = LINES.intro;
  } else if (name === 'talk') {
    // Bramble mid-conversation, choices open, Wren beside him.
    state.wrenX = 420;
    state.facing = -1;
    openFoxDialogue(state);
  } else if (name === 'puzzle') {
    // Mid-puzzle: the key is won, the chest stands open, the Moonseed
    // is in the pocket and the lantern waits.
    state.wrenX = 880;
    state.fedFox = true;
    state.chestOpen = true;
    state.talkedFox = true;
    state.inventory = ['map', 'seed'];
    state.narration = LINES.chestOpen;
  } else if (name === 'end') {
    // The ending: lantern burning, gate open, the win screen up.
    state.wrenX = 210;
    state.facing = -1;
    state.fedFox = true;
    state.chestOpen = true;
    state.lanternLit = true;
    state.gateOpen = true;
    state.won = true;
    state.inventory = ['map'];
    state.narration = LINES.gateOpen;
  }
  window.__shotReady = false;
}
