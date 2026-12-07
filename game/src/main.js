// main.js — one job: boot the game and run its frame loop.
// It wires state, input and render together and owns the tiny
// WebAudio blips (synthesised, no sound files, no network).

import { VIEW, LINES } from './config.js';
import { createState } from './state.js';
import { createInput, updateWalk } from './input.js';
import { render } from './render.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

export const state = createState();
window.__game = { state }; // playtest hook: lets a test read the live state
const input = createInput(canvas, state);

// --- Tiny synth: one oscillator blip per event, created on first click ---
let audioCtx = null;
function blip(freq, dur) {
  if (state.muted) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + dur);
  } catch {
    // Sound is garnish; a browser without audio still plays.
  }
}

let lastFed = false;
let lastLit = false;
canvas.addEventListener('click', () => {
  blip(520, 0.12);
  // Restart after winning: a click on the win screen resets the tale.
  if (state.won && !state.dialogue) {
    const fresh = createState();
    Object.assign(state, fresh);
    state.narration = LINES.intro;
  }
});

// Shot mode (used only by the maker's screenshots): ?shot=start|talk|puzzle|end
// puts the game in a fixed, readable state and tells the screenshot
// tool the frame is ready. It never runs in normal play.
const params = new URLSearchParams(window.location.search);
if (params.has('shot')) {
  applyShot(state, params.get('shot'));
} else {
  state.narration = LINES.intro;
}

let last = performance.now();
let shotReadyAt = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.elapsed += dt;
  const t = state.elapsed;

  updateWalk(state, dt);
  if (state.fedFox && !lastFed) blip(660, 0.2);
  if (state.lanternLit && !lastLit) { blip(880, 0.35); blip(1170, 0.4); }
  lastFed = state.fedFox;
  lastLit = state.lanternLit;

  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  render(ctx, state, input, t);

  // The canvas cursor: a pointer over anything usable, a hand when an
  // item is armed, the default arrow elsewhere.
  canvas.style.cursor = state.selectedItem ? 'copy' : input.hover ? 'pointer' : 'default';

  if (params.has('shot')) {
    shotReadyAt += dt;
    if (shotReadyAt > 0.6) window.__shotReady = true;
  } else {
    window.__shotReady = true;
  }
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
