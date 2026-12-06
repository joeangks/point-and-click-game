// Kopi Senja — the world: flags, inventory and the puzzle chain.
// Every rule lives here; render.js only draws what this state says.

import { HOTSPOTS, ITEMS, MBAH_LINES, NARRATION, START_INVENTORY } from './config.js';

export const EVENT_NONE = 0;
export const EVENT_SERVED = 1;

/** A fresh world: Rani arrives at the stall with a coin and a box of matches. */
export function createWorld() {
  return {
    flags: {
      talked: false,
      keyFound: false,
      drawerOpen: false,
      recipeFound: false,
      sugarBought: false,
      stoveLit: false,
      brewed: false,
      coffeePoured: false,
      served: false,
      coinOffered: false,
    },
    inventory: START_INVENTORY.map((id) => ITEMS[id].id),
    selected: null,
    dialogue: MBAH_LINES.greeting,
    speaker: 'Mbah Sastro',
    steps: 0,
    ended: false,
  };
}

/** The hotspot whose rectangle holds (x, y) in logical coordinates, or null. */
export function hotspotAt(world, x, y) {
  for (const spot of HOTSPOTS) {
    if (x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) return spot;
  }
  return null;
}

function say(world, speaker, line) {
  world.dialogue = line;
  world.speaker = speaker;
}

function take(world, id) {
  if (!world.inventory.includes(id)) world.inventory.push(id);
}

function drop(world, id) {
  world.inventory = world.inventory.filter((held) => held !== id);
}

function has(world, id) {
  return world.inventory.includes(id);
}

/**
 * Use the selected inventory item on a hotspot. Returns true when the
 * combination did something, so the input layer can clear the selection.
 */
export function useItemOn(world, itemId, spotId) {
  world.steps += 1;
  const f = world.flags;
  if (itemId === 'coin' && spotId === 'sugar' && !f.sugarBought) {
    f.sugarBought = true;
    drop(world, 'coin');
    take(world, 'sugar');
    say(world, 'Mbah Sastro', NARRATION.sugarBought);
    return true;
  }
  if (itemId === 'coin' && spotId === 'mbah') {
    f.coinOffered = true;
    say(world, 'Mbah Sastro', MBAH_LINES.coinRefused);
    return true;
  }
  if (itemId === 'key' && spotId === 'drawer' && !f.drawerOpen) {
    f.drawerOpen = true;
    f.recipeFound = true;
    drop(world, 'key');
    take(world, 'recipe');
    say(world, 'Rani', NARRATION.drawerOpened);
    return true;
  }
  if (itemId === 'matches' && spotId === 'kettle' && !f.stoveLit) {
    f.stoveLit = true;
    say(world, 'Rani', NARRATION.stoveLit);
    return true;
  }
  if (itemId === 'sugar' && spotId === 'kettle' && f.stoveLit && !f.brewed) {
    if (!f.recipeFound) {
      say(world, 'Rani', NARRATION.needRecipe);
      return true;
    }
    drop(world, 'sugar');
    f.brewed = true;
    say(world, 'Rani', NARRATION.brewed);
    return true;
  }
  if (itemId === 'recipe' && spotId === 'kettle' && f.stoveLit && !f.brewed) {
    if (!f.sugarBought) {
      say(world, 'Rani', NARRATION.needSugar);
      return true;
    }
    if (has(world, 'sugar')) drop(world, 'sugar');
    f.brewed = true;
    say(world, 'Rani', NARRATION.brewed);
    return true;
  }
  if (itemId === 'coffee' && spotId === 'mbah' && has(world, 'coffee') && !f.served) {
    return serveCoffee(world);
  }
  say(world, 'Rani', NARRATION.wrongUse);
  return true;
}

/** Serve the brewed cup to Mbah Sastro: the win condition. */
export function serveCoffee(world) {
  world.flags.served = true;
  world.ended = true;
  drop(world, 'coffee');
  say(world, 'Mbah Sastro', MBAH_LINES.served);
  return true;
}

/** Click a hotspot with nothing selected: look, discover, or talk. */
export function clickHotspot(world, spotId) {
  world.steps += 1;
  const f = world.flags;
  if (spotId === 'mbah') {
    talkToMbah(world);
    return EVENT_NONE;
  }
  if (spotId === 'radio' && !f.keyFound) {
    f.keyFound = true;
    take(world, 'key');
    say(world, 'Rani', NARRATION.radioKey);
    return EVENT_NONE;
  }
  if (spotId === 'radio') {
    say(world, 'Rani', NARRATION.radioStatic);
    return EVENT_NONE;
  }
  if (spotId === 'drawer' && !f.drawerOpen) {
    say(world, 'Rani', NARRATION.drawerLocked);
    return EVENT_NONE;
  }
  if (spotId === 'drawer') {
    say(world, 'Rani', 'Laci sudah terbuka. Resepnya sudah di tanganmu.');
    return EVENT_NONE;
  }
  if (spotId === 'sugar' && !f.sugarBought) {
    say(world, 'Mbah Sastro', NARRATION.sugarEmpty);
    return EVENT_NONE;
  }
  if (spotId === 'sugar') {
    say(world, 'Rani', 'Karung gula sudah kosong — bongkah terakhir sudah kubeli.');
    return EVENT_NONE;
  }
  if (spotId === 'kettle') {
    if (f.brewed) {
      take(world, 'coffee');
      f.brewed = false;
      f.coffeePoured = true;
      say(world, 'Rani', 'Secangkir Kopi Senja dituang. Sajikan pada Mbah Sastro!');
      return EVENT_NONE;
    }
    if (!f.stoveLit) {
      say(world, 'Rani', NARRATION.stoveCold);
      return EVENT_NONE;
    }
    say(world, 'Rani', NARRATION.kettleReady);
    return EVENT_NONE;
  }
  return EVENT_NONE;
}

/**
 * Talk to Mbah Sastro. He remembers what Rani has done: the line he picks
 * follows the furthest flag the player has reached.
 */
export function talkToMbah(world) {
  const f = world.flags;
  f.talked = true;
  if (f.served) return say(world, 'Mbah Sastro', MBAH_LINES.served);
  if (f.brewed || f.coffeePoured) return say(world, 'Mbah Sastro', MBAH_LINES.afterBrew);
  if (f.stoveLit) return say(world, 'Mbah Sastro', MBAH_LINES.afterFire);
  if (f.sugarBought) return say(world, 'Mbah Sastro', MBAH_LINES.afterSugar);
  if (f.recipeFound) return say(world, 'Mbah Sastro', MBAH_LINES.afterRecipe);
  if (f.keyFound) return say(world, 'Mbah Sastro', MBAH_LINES.afterKey);
  if (f.coinOffered) return say(world, 'Mbah Sastro', MBAH_LINES.coinRefused);
  return say(world, 'Mbah Sastro', MBAH_LINES.greeting);
}

/** True once the cup has been poured and waits in the inventory. */
export function coffeeReady(world) {
  return has(world, 'coffee');
}
