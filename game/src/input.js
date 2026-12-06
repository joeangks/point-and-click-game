// Kopi Senja — input: mouse hover and clicks, keyboard play.
// Converts screen pixels to the logical 1280x720 field, then hands the
// world the hotspot or inventory slot the player meant.

import { FIELD, HOTSPOTS } from './config.js';
import { clickHotspot, hotspotAt, useItemOn } from './world.js';
import { slotAt, toggleSelect } from './inventory.js';

/** Scale a canvas-relative pixel into logical field coordinates. */
export function toLogical(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * FIELD.width,
    y: ((clientY - rect.top) / rect.height) * FIELD.height,
  };
}

/** The hover state the renderer reads: hotspot id plus the mouse position. */
export function createHover() {
  return { id: null, mouse: null };
}

/** Refresh the hover state for a mouse position in logical coordinates. */
export function updateHover(world, hover, x, y) {
  const spot = hotspotAt(world, x, y);
  const slot = slotAt(world, x, y);
  hover.id = spot ? spot.id : null;
  hover.mouse = { x, y };
  hover.slot = slot;
  return hover;
}

/** The cursor the canvas should show for the current hover. */
export function cursorFor(hover) {
  if (hover.id !== null || hover.slot >= 0) return 'pointer';
  return 'default';
}

/** Handle a click at logical (x, y): use a selected item, or click a hotspot/slot. */
export function handleClick(world, x, y) {
  const slot = slotAt(world, x, y);
  if (slot >= 0) {
    toggleSelect(world, slot);
    return;
  }
  const spot = hotspotAt(world, x, y);
  if (!spot) {
    world.selected = null;
    return;
  }
  if (world.selected) {
    const item = world.selected;
    world.selected = null;
    useItemOn(world, item, spot.id);
    return;
  }
  clickHotspot(world, spot.id);
}

/**
 * Keyboard play: Tab cycles the hotspots, Enter uses the focused one,
 * 1-6 pick an inventory item, Escape clears the selection.
 */
export function handleKey(world, key, focus) {
  if (key === 'Tab') {
    focus.index = (focus.index + 1) % HOTSPOTS.length;
    return HOTSPOTS[focus.index];
  }
  if (key === 'Enter' || key === ' ') {
    const spot = HOTSPOTS[focus.index];
    if (!spot) return null;
    if (world.selected) {
      const item = world.selected;
      world.selected = null;
      useItemOn(world, item, spot.id);
    } else {
      clickHotspot(world, spot.id);
    }
    return spot;
  }
  if (key === 'Escape') {
    world.selected = null;
    return null;
  }
  const digit = Number.parseInt(key, 10);
  if (digit >= 1 && digit <= world.inventory.length) {
    toggleSelect(world, digit - 1);
  }
  return null;
}

/** The keyboard focus: which hotspot Tab has landed on. */
export function createFocus() {
  return { index: -1 };
}
