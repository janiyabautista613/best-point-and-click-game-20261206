// puzzles.js — one job: what happens when Wren reaches a hotspot,
// with or without an inventory item in hand. Story first: the right
// object in the right place advances the tale; the wrong one gets a
// witty refusal, never a silent combine-everything.

import { LINES, HOTSPOTS } from './config.js';
import { hasItem, giveItem, takeItem } from './state.js';
import { openFoxDialogue } from './dialogue.js';

export function hotspotWalkTarget(id) {
  const spots = { fox: 420, lantern: 640, chest: 880, well: 1030, gate: 170 };
  return spots[id] ?? 640;
}

function say(state, text) {
  state.narration = text;
  state.toast = '';
}

function toast(state, text) {
  state.toast = text;
  state.toastUntil = state.elapsed + 2.5;
}

export function useHotspot(state, id) {
  if (state.dialogue) return;
  const item = state.selectedItem;
  if (item) return useItemOn(state, item, id);

  switch (id) {
    case 'fox':
      openFoxDialogue(state);
      break;
    case 'chest':
      if (state.chestOpen) {
        say(state, 'Wren: Empty now — the Moonseed was the only thing in there, humming away.');
      } else if (hasItem(state, 'key')) {
        state.chestOpen = true;
        takeItem(state, 'key');
        giveItem(state, 'seed');
        say(state, LINES.chestOpen);
      } else {
        say(state, state.fedFox ? LINES.needKey : LINES.chestLocked);
      }
      break;
    case 'lantern':
      if (state.lanternLit) {
        say(state, 'Wren: It burns warm and gold. The orchard can breathe again.');
      } else if (hasItem(state, 'seed')) {
        state.lanternLit = true;
        takeItem(state, 'seed');
        say(state, LINES.lanternLit);
      } else {
        say(state, LINES.lanternDark);
      }
      break;
    case 'well':
      state.wishesMade += 1;
      say(state, state.wishesMade === 1 ? LINES.well : 'Wren: I wished again, just in case. The well keeps the spares.');
      break;
    case 'gate':
      if (state.lanternLit) {
        state.gateOpen = true;
        state.won = true;
        say(state, LINES.gateOpen);
      } else {
        say(state, LINES.gateLocked);
      }
      break;
    default:
      break;
  }
  state.selectedItem = null;
}

export function useItemOn(state, item, hotspotId) {
  state.selectedItem = null;
  // The three true pairings — the story's spine.
  if (item === 'honey' && hotspotId === 'fox') {
    state.talkedFox = true;
    state.fedFox = true;
    takeItem(state, 'honey');
    giveItem(state, 'key');
    say(state, LINES.foxFed);
    return;
  }
  if (item === 'key' && hotspotId === 'chest') {
    if (state.chestOpen) { say(state, 'Wren: The chest is already open.'); return; }
    state.chestOpen = true;
    takeItem(state, 'key');
    giveItem(state, 'seed');
    say(state, LINES.chestOpen);
    return;
  }
  if (item === 'seed' && hotspotId === 'lantern') {
    if (state.lanternLit) { say(state, 'Wren: It already burns.'); return; }
    state.lanternLit = true;
    takeItem(state, 'seed');
    say(state, LINES.lanternLit);
    return;
  }
  // The map is for reading, not for using on things.
  if (item === 'map') {
    say(state, LINES.mapHint);
    return;
  }
  // Everything else: a story-flavoured refusal, and a hint toward the real pairing.
  if (item === 'honey') {
    toast(state, LINES.wrongItem + ' (The honey belongs to Bramble.)');
  } else if (item === 'key') {
    toast(state, LINES.wrongItem + ' (The key fits only the seed chest.)');
  } else if (item === 'seed') {
    toast(state, LINES.wrongItem + ' (The Moonseed belongs in the great lantern.)');
  } else {
    toast(state, LINES.wrongItem);
  }
}

// Where the mouse is hovering: a hotspot id, 'inventory:<id>', or null.
// The cursor label is built here too, so input.js stays dumb.
export function hitTest(state, x, y) {
  for (const hotspot of Object.values(HOTSPOTS)) {
    const dx = x - hotspot.x;
    const dy = y - (hotspot.y - 20);
    if (dx * dx + dy * dy < hotspot.r * hotspot.r) return { kind: 'hotspot', id: hotspot.id };
  }
  return null;
}

export function cursorLabel(state, hit) {
  if (!hit) return '';
  const hotspot = HOTSPOTS[hit.id];
  if (state.selectedItem) return `Use ${state.selectedItem === 'honey' ? 'Honey Jar' : state.selectedItem === 'key' ? 'Rusty Key' : state.selectedItem === 'seed' ? 'Moonseed' : 'Map'} on ${hotspot.label}`;
  return `${hotspot.verb} ${hotspot.label}`;
}
