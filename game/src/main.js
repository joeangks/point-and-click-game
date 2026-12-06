// Kopi Senja — boot and the game loop. In normal play the scene animates
// with real time; with ?shot=start|play|end the scene is staged once from
// the deterministic script and painted at a fixed time, for screenshots.

import { FIELD } from './config.js';
import { createWorld } from './world.js';
import { renderFrame } from './render.js';
import { createFocus, createHover, cursorFor, handleClick, handleKey, toLogical, updateHover } from './input.js';
import { SHOT_TIME, stageShot } from './shots.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shotName = params.get('shot');

function fitCanvas() {
  const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
  const width = Math.floor(FIELD.width * scale);
  const height = Math.floor(FIELD.height * scale);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  canvas.width = FIELD.width;
  canvas.height = FIELD.height;
}

function announce(world) {
  status.textContent = `${world.speaker}: ${world.dialogue}`;
}

if (shotName) {
  // Screenshot mode: one deterministic frame, no animation, no input.
  const world = stageShot(shotName);
  fitCanvas();
  renderFrame(ctx, world, SHOT_TIME, null);
  announce(world);
  document.title = `Kopi Senja — shot ${shotName}`;
} else {
  const world = createWorld();
  const hover = createHover();
  const focus = createFocus();
  let last = performance.now();
  // Exposed for automated play-testing only; the game never reads it back.
  window.__kopiSenja = world;

  fitCanvas();
  window.addEventListener('resize', fitCanvas);

  canvas.addEventListener('mousemove', (event) => {
    const p = toLogical(canvas, event.clientX, event.clientY);
    updateHover(world, hover, p.x, p.y);
    canvas.style.cursor = cursorFor(hover);
  });
  canvas.addEventListener('mouseleave', () => {
    hover.id = null;
    hover.mouse = null;
  });
  canvas.addEventListener('click', (event) => {
    const p = toLogical(canvas, event.clientX, event.clientY);
    handleClick(world, p.x, p.y);
    announce(world);
  });
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') event.preventDefault();
    const spot = handleKey(world, event.key, focus);
    if (spot) {
      hover.id = spot.id;
      hover.mouse = { x: spot.x + spot.w / 2, y: spot.y + spot.h / 2 };
    }
    announce(world);
  });

  const loop = (now) => {
    const time = now / 1000;
    renderFrame(ctx, world, time, hover);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  announce(world);
}
