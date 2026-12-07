// config.js — one job: every tunable number and every line of story text.
// Nothing here draws or decides; the other modules read these values.

export const VIEW = { width: 1280, height: 800 };
export const WALK_SPEED = 300; // px per second
export const GROUND_Y = 640; // the path Wren walks on

export const TITLE = 'Wren and the Lantern Orchard';
export const SUBTITLE = 'A tiny point-and-click tale of honey, keys and one last light';

// Hotspot geometry lives here so art, input and puzzles all agree on it.
export const HOTSPOTS = {
  fox:    { id: 'fox',    label: 'Bramble the fox',  x: 300, y: 560, r: 90,  verb: 'Talk' },
  lantern:{ id: 'lantern',label: 'The dark lantern', x: 640, y: 430, r: 80,  verb: 'Light' },
  chest:  { id: 'chest',  label: 'The seed chest',   x: 960, y: 590, r: 85,  verb: 'Open' },
  well:   { id: 'well',   label: 'The wishing well', x: 1120, y: 600, r: 70, verb: 'Look' },
  gate:   { id: 'gate',   label: 'The orchard gate', x: 90,  y: 470, r: 85,  verb: 'Open' },
};

// Inventory item definitions: id, display name, short hint.
export const ITEMS = {
  honey: { id: 'honey', name: 'Honey Jar', hint: 'Sticky, golden, still warm from the hive.' },
  map:   { id: 'map',   name: 'Tattered Map', hint: 'Grandma’s map. An X marks the seed chest.' },
  key:   { id: 'key',   name: 'Rusty Key', hint: 'Warm from Bramble’s pocket. It smells of fox.' },
  seed:  { id: 'seed',  name: 'Moonseed', hint: 'It hums faintly, like a firefly dreaming.' },
};

// All spoken lines, in one place so the dialogue tree stays readable.
export const LINES = {
  intro: 'Wren: The orchard has gone dark — and the gate home will only open for lantern-light.',
  foxFirst: 'Bramble: Well, well. A keeper, come at dusk. My belly says you carry honey. My nose is never wrong.',
  foxFed: 'Bramble: That honey was worth every whisker. Here — the key to the seed chest. I was saving it for a rainy century.',
  foxAfter: 'Bramble: The chest, little keeper. Rusty key, old lock. You know how this goes.',
  foxHungry: 'Bramble: Honey first, heroics later. A fox cannot think on an empty stomach.',
  chestLocked: 'Wren: Locked tight. The keyhole is shaped like a fox’s ear. Curious.',
  chestOpen: 'Wren: Inside — a Moonseed, glowing like a captured star. This is what the lantern has been waiting for.',
  lanternDark: 'Wren: The lantern is cold and dark. It needs more than a match — it needs a Moonseed.',
  lanternLit: 'Wren: The Moonseed catches — and the lantern blooms with warm gold light!',
  well: 'Wren: “Throw in a wish,” says the plaque. I wished for the orchard to glow again. Best spend it well.',
  gateLocked: 'Wren: The gate is shut fast. Only lantern-light will open it — the old orchard rule.',
  gateOpen: 'Wren: The gate swings open on its own. Home, and the orchard glowing behind me.',
  win: 'The orchard glows again. Wren walks home under lantern-light — and Bramble gets the last of the honey.',
  wrongItem: 'Wren: That doesn’t belong here. The orchard has its own logic.',
  mapHint: 'Wren: The map says: honey for the fox, key for the chest, seed for the lantern.',
  needKey: 'Wren: I need the key first — and keys around here belong to foxes.',
  needSeed: 'Wren: The lantern wants a Moonseed, and Moonseeds sleep in the seed chest.',
};

export const OBJECTIVES = {
  start: 'Find a way to light the dark lantern.',
  fedFox: 'Bramble gave you a key — try it on the seed chest.',
  hasSeed: 'Plant the Moonseed in the dark lantern.',
  lit: 'The lantern burns! Open the orchard gate.',
  won: 'The orchard glows again.',
};
