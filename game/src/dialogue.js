// dialogue.js — one job: the talking. Bramble the fox remembers what
// Wren has done, so every line he speaks depends on the story flags.

import { LINES } from './config.js';

function talk(state, speaker, text, choices) {
  state.dialogue = { speaker, text, choices: choices || null };
}

function endTalk(state, narration) {
  state.dialogue = null;
  if (narration) state.narration = narration;
}

export function openFoxDialogue(state) {
  state.talkedFox = true;
  if (!state.fedFox) {
    talk(state, 'Bramble the fox', LINES.foxFirst, [
      {
        label: '“I do have honey. What’s it worth to you?”',
        next: () => {
          talk(state, 'Bramble the fox', 'Bramble: A key, little keeper. The rusty one in my paw — it opens the seed chest by the old tree. Fair trade?', [
            { label: 'Give him the honey jar', next: () => feedFox(state) },
            { label: '“Keep your key. I’ll find another way.”', next: () => endTalk(state, LINES.foxHungry) },
          ]);
        },
      },
      {
        label: '“Why is the orchard dark?”',
        next: () => {
          talk(state, 'Bramble the fox', 'Bramble: The great lantern went cold years ago, and only a Moonseed can wake it. Moonseeds sleep in the seed chest — and the chest answers to my key.', [
            { label: '“Then let’s trade: honey for the key.”', next: () => feedFox(state) },
            { label: 'Step back', next: () => endTalk(state, '') },
          ]);
        },
      },
      {
        label: '“Nice tail.”',
        next: () => {
          talk(state, 'Bramble the fox', 'Bramble: Flattery! I do like you. Still — honey first, compliments second. A fox has his priorities.', [
            { label: 'Give him the honey jar', next: () => feedFox(state) },
            { label: 'Step back', next: () => endTalk(state, '') },
          ]);
        },
      },
    ]);
  } else if (!state.chestOpen) {
    talk(state, 'Bramble the fox', LINES.foxAfter, [
      { label: '“Thanks, Bramble.”', next: () => endTalk(state, 'Wren: The chest, then. Rusty key, old lock.') },
      { label: '“What’s a Moonseed, exactly?”', next: () => {
        talk(state, 'Bramble the fox', 'Bramble: A star that fell into an orchard and decided to stay. Plant it in the great lantern and watch the dark run away.', [
          { label: '“Got it.”', next: () => endTalk(state, '') },
        ]);
      } },
    ]);
  } else if (!state.lanternLit) {
    talk(state, 'Bramble the fox', 'Bramble: You have the Moonseed, I can smell it humming. The great lantern, little keeper — plant it there.', [
      { label: '“On my way.”', next: () => endTalk(state, '') },
    ]);
  } else {
    talk(state, 'Bramble the fox', 'Bramble: Look at it glow! The orchard remembers how to shine. You did well, keeper — now go on home before the gate changes its mind.', [
      { label: '“Thank you, Bramble.”', next: () => endTalk(state, 'Wren: Time to open the gate.') },
    ]);
  }
}

export function feedFox(state) {
  state.fedFox = true;
  state.inventory = state.inventory.filter((item) => item !== 'honey');
  if (!state.inventory.includes('key')) state.inventory.push('key');
  talk(state, 'Bramble the fox', LINES.foxFed, [
    { label: 'Take the rusty key', next: () => endTalk(state, 'Wren: A rusty key! Now — the seed chest.') },
  ]);
}
