// Kopi Senja — the deterministic screenshot scenes behind ?shot=.
// Each scene replays the real rules from a fresh world with a fixed script
// of clicks and uses, so the frame is what real play looks like and the
// same seed always gives the same frame.

import { clickHotspot, createWorld, useItemOn } from './world.js';

export const SHOT_TIME = 1.6;

/** Run the scripted moves of a scene on a fresh world and return it. */
export function stageShot(name) {
  const world = createWorld();
  if (name === 'play') {
    // Mid-puzzle: the key is found, the drawer is open, sugar is bought,
    // the stove is lit — the recipe waits to be brewed.
    clickHotspot(world, 'radio');
    useItemOn(world, 'key', 'drawer');
    useItemOn(world, 'coin', 'sugar');
    useItemOn(world, 'matches', 'kettle');
    world.selected = 'recipe';
    return world;
  }
  if (name === 'end') {
    // The whole chain, through to the cup served and the ending shown.
    clickHotspot(world, 'radio');
    useItemOn(world, 'key', 'drawer');
    useItemOn(world, 'coin', 'sugar');
    useItemOn(world, 'matches', 'kettle');
    useItemOn(world, 'sugar', 'kettle');
    clickHotspot(world, 'kettle');
    useItemOn(world, 'coffee', 'mbah');
    return world;
  }
  // start (and any unknown name): Rani has just arrived, Mbah greets her.
  return world;
}
