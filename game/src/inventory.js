// Kopi Senja — the inventory strip: what Rani carries, what is selected,
// and the strip's geometry, shared by the renderer and the input layer.

import { ITEMS } from './config.js';

export const STRIP = { x: 24, y: 636, w: 1232, h: 68 };
export const SLOT = { size: 52, gap: 12 };

/** The items in the strip, in order, with their display data. */
export function stripItems(world) {
  return world.inventory.map((id) => ITEMS[id]);
}

/** The slot rectangle for the item at `index` (0-based) in the strip. */
export function slotRect(index) {
  return {
    x: STRIP.x + 150 + index * (SLOT.size + SLOT.gap),
    y: STRIP.y + 8,
    w: SLOT.size,
    h: SLOT.size,
  };
}

/** The inventory index whose slot holds (x, y), or -1. */
export function slotAt(world, x, y) {
  for (let index = 0; index < world.inventory.length; index += 1) {
    const r = slotRect(index);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return index;
  }
  return -1;
}

/** Select the item at `index`, or clear the selection when it is already picked. */
export function toggleSelect(world, index) {
  const id = world.inventory[index];
  world.selected = world.selected === id ? null : id;
  return world.selected;
}

/** The selected item's id, or null. */
export function selectedItem(world) {
  return world.selected;
}
