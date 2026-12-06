// Kopi Senja — the dialogue box: who is speaking, and the line they say.
// The box is drawn by render.js; this file owns the text shown in it and
// the small memory of lines already spoken, so repeats stay fresh.

import { MBAH_LINES } from './config.js';

/** The line the box shows right now, with its speaker. */
export function currentLine(world) {
  return { speaker: world.speaker, text: world.dialogue };
}

/** Mbah's greeting again, for when the player asks him to repeat himself. */
export function repeatGreeting() {
  return MBAH_LINES.greeting;
}

/**
 * Split a long line into wrapped rows that fit `maxWidth` on the given
 * canvas context, so the dialogue box never overflows its frame.
 */
export function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const rows = [];
  let row = '';
  for (const word of words) {
    const trial = row === '' ? word : `${row} ${word}`;
    if (ctx.measureText(trial).width > maxWidth && row !== '') {
      rows.push(row);
      row = word;
    } else {
      row = trial;
    }
  }
  if (row !== '') rows.push(row);
  return rows;
}
