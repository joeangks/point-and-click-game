// Kopi Senja — the renderer: one painted night-market scene on a canvas.
// Everything is drawn with canvas shapes (no image files, no network).
// `time` drives the fire, steam and lantern sway; shots pass a fixed time
// so the same seed always paints the same frame.

import { FIELD, FONT, FONT_DISPLAY, HOTSPOTS, ITEMS, PALETTE, ENDING_LINE, ENDING_TITLE } from './config.js';
import { currentLine, wrapText } from './dialogue.js';
import { STRIP, slotRect, stripItems } from './inventory.js';

/** A tiny deterministic RNG (mulberry32) so stars and lights never move. */
export function seededRandom(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const STARS = (() => {
  const rand = seededRandom(20261206);
  const stars = [];
  for (let i = 0; i < 90; i += 1) {
    stars.push({ x: rand() * FIELD.width, y: rand() * 260, r: 0.6 + rand() * 1.6, tw: rand() * 6.28 });
  }
  return stars;
})();

const BULBS = (() => {
  const rand = seededRandom(77);
  const bulbs = [];
  for (let i = 0; i < 14; i += 1) {
    bulbs.push({ x: 90 + i * 86, sag: 26 + rand() * 18, hue: ['#ffd166', '#ff8fa3', '#7ee8c7'][i % 3] });
  }
  return bulbs;
})();

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSky(ctx, time) {
  const g = ctx.createLinearGradient(0, 0, 0, 420);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.55, PALETTE.skyMid);
  g.addColorStop(0.85, PALETTE.skyLow);
  g.addColorStop(1, PALETTE.horizon);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, FIELD.width, 430);
  for (const s of STARS) {
    const a = 0.35 + 0.45 * Math.abs(Math.sin(time * 0.7 + s.tw));
    ctx.globalAlpha = a;
    ctx.fillStyle = '#fff8e0';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Moon, high in the clear sky above the awning.
  ctx.fillStyle = '#ffeec2';
  ctx.beginPath();
  ctx.arc(1200, 58, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(200, 170, 120, 0.5)';
  ctx.beginPath();
  ctx.arc(1190, 52, 6, 0, Math.PI * 2);
  ctx.arc(1208, 66, 4, 0, Math.PI * 2);
  ctx.fill();
  // Distant market roofs.
  ctx.fillStyle = '#2a1740';
  ctx.fillRect(0, 330, FIELD.width, 100);
  ctx.fillStyle = '#1c0f2e';
  for (let i = 0; i < 7; i += 1) {
    const x = 40 + i * 180;
    ctx.beginPath();
    ctx.moveTo(x, 360);
    ctx.lineTo(x + 70, 300);
    ctx.lineTo(x + 140, 360);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#241a20';
  ctx.fillRect(0, 420, FIELD.width, FIELD.height - 420);
}

function drawStall(ctx, time) {
  // Posts and striped awning.
  ctx.fillStyle = PALETTE.stallWoodDark;
  ctx.fillRect(64, 120, 18, 500);
  ctx.fillRect(1198, 120, 18, 500);
  for (let i = 0; i < 12; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? PALETTE.awningA : PALETTE.awningB;
    const x = 64 + i * 96;
    ctx.beginPath();
    ctx.moveTo(x, 96);
    ctx.lineTo(x + 96, 96);
    ctx.lineTo(x + 96, 168);
    ctx.lineTo(x + 48, 192);
    ctx.lineTo(x, 168);
    ctx.closePath();
    ctx.fill();
  }
  // String lights sagging under the awning.
  ctx.strokeStyle = 'rgba(40, 24, 16, 0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(82, 200);
  for (const b of BULBS) ctx.quadraticCurveTo(b.x, 200 + b.sag * 2, b.x + 43, 200);
  ctx.stroke();
  for (const b of BULBS) {
    const sway = Math.sin(time * 0.9 + b.x) * 2;
    ctx.fillStyle = b.hue;
    ctx.beginPath();
    ctx.arc(b.x + sway, 200 + b.sag, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 210, 120, 0.25)';
    ctx.beginPath();
    ctx.arc(b.x + sway, 200 + b.sag, 14, 0, Math.PI * 2);
    ctx.fill();
  }
  // Counter: wooden top and planked front.
  ctx.fillStyle = PALETTE.counterTop;
  ctx.fillRect(56, 470, 1168, 18);
  ctx.fillStyle = PALETTE.stallWood;
  ctx.fillRect(56, 488, 1168, 132);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  for (let i = 1; i < 8; i += 1) ctx.fillRect(56 + i * 146, 488, 3, 132);
  ctx.fillStyle = 'rgba(255, 220, 160, 0.12)';
  ctx.fillRect(56, 488, 1168, 6);
  // Hanging lanterns over the counter.
  for (const lx of [420, 760, 1060]) {
    ctx.strokeStyle = '#3a2412';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(lx, 192);
    ctx.lineTo(lx, 238);
    ctx.stroke();
    const flick = 0.85 + 0.15 * Math.sin(time * 2.2 + lx);
    ctx.globalAlpha = 0.35 * flick;
    ctx.fillStyle = PALETTE.lanternGlow;
    ctx.beginPath();
    ctx.arc(lx, 262, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#d94f30';
    ctx.beginPath();
    ctx.ellipse(lx, 262, 16, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f5c542';
    ctx.fillRect(lx - 16, 252, 32, 6);
    ctx.fillRect(lx - 16, 268, 32, 6);
  }
}

function drawKettle(ctx, world, time) {
  const f = world.flags;
  // Stove burner on the counter.
  ctx.fillStyle = '#2b2b30';
  ctx.fillRect(110, 448, 150, 22);
  ctx.fillStyle = '#44454d';
  ctx.fillRect(118, 440, 134, 8);
  if (f.stoveLit) {
    for (let i = 0; i < 5; i += 1) {
      const wob = Math.sin(time * 9 + i * 1.7) * 4;
      ctx.fillStyle = i % 2 === 0 ? PALETTE.flameA : PALETTE.flameB;
      ctx.beginPath();
      ctx.moveTo(130 + i * 24 + wob, 442);
      ctx.lineTo(142 + i * 24 + wob, 408 + (i % 3) * 4);
      ctx.lineTo(154 + i * 24 + wob, 442);
      ctx.closePath();
      ctx.fill();
    }
  }
  // Copper kettle with spout and handle.
  ctx.fillStyle = '#b87333';
  ctx.beginPath();
  ctx.moveTo(130, 440);
  ctx.quadraticCurveTo(128, 380, 160, 366);
  ctx.lineTo(220, 366);
  ctx.quadraticCurveTo(252, 380, 250, 440);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d99a4e';
  ctx.fillRect(150, 380, 80, 10);
  ctx.fillStyle = '#8a5a2e';
  ctx.beginPath();
  ctx.moveTo(250, 400);
  ctx.quadraticCurveTo(282, 396, 286, 372);
  ctx.lineTo(278, 368);
  ctx.quadraticCurveTo(268, 388, 248, 392);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5d3a1a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(190, 366, 18, Math.PI, 0);
  ctx.stroke();
  if (f.stoveLit || f.brewed || f.coffeePoured) {
    for (let i = 0; i < 3; i += 1) {
      const rise = ((time * 22 + i * 26) % 60);
      ctx.globalAlpha = 0.7 * (1 - rise / 60);
      ctx.strokeStyle = PALETTE.steam;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(176 + i * 14, 360 - rise * 0.5);
      ctx.quadraticCurveTo(186 + i * 14 + Math.sin(time * 3 + i) * 6, 340 - rise * 0.5, 176 + i * 14, 322 - rise * 0.5);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
}

function drawRadio(ctx, world) {
  // Old wooden radio on the counter, dial glowing faintly.
  ctx.fillStyle = '#5d3a1a';
  roundRect(ctx, 566, 396, 120, 74, 8);
  ctx.fill();
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(578, 408, 52, 30);
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(584, 420, 40, 4);
  ctx.fillStyle = '#2b2b30';
  ctx.beginPath();
  ctx.arc(660, 424, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#888';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(660, 424, 12, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#999';
  ctx.beginPath();
  ctx.moveTo(640, 396);
  ctx.lineTo(676, 330);
  ctx.stroke();
}

function drawSugarSack(ctx, world) {
  // Burlap sack of palm sugar, hung by a rope from the awning.
  ctx.strokeStyle = '#3a2412';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(385, 192);
  ctx.lineTo(385, 330);
  ctx.stroke();
  ctx.fillStyle = world.flags.sugarBought ? '#8a6d3b' : '#a98a56';
  ctx.beginPath();
  ctx.moveTo(345, 330);
  ctx.quadraticCurveTo(335, 400, 360, 452);
  ctx.lineTo(410, 452);
  ctx.quadraticCurveTo(435, 400, 425, 330);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#6b4f2a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(345, 330);
  ctx.lineTo(425, 330);
  ctx.stroke();
  ctx.fillStyle = '#3a2412';
  ctx.font = `bold 15px ${FONT}`;
  ctx.fillText('GULA', 362, 400);
  if (!world.flags.sugarBought) {
    ctx.fillStyle = '#ffd166';
    ctx.font = `bold 13px ${FONT}`;
    ctx.fillText('1 koin', 362, 428);
  }
}

function drawDrawer(ctx, world) {
  // Wooden drawer set into the counter front, with a brass knob.
  const open = world.flags.drawerOpen;
  ctx.fillStyle = open ? '#3a2412' : PALETTE.stallWoodDark;
  ctx.fillRect(884, 504, 142, 76);
  ctx.strokeStyle = '#2b1a0c';
  ctx.lineWidth = 3;
  ctx.strokeRect(884, 504, 142, 76);
  if (open) {
    ctx.fillStyle = '#f5e6c8';
    ctx.fillRect(892, 512, 126, 60);
    ctx.strokeStyle = '#7a5a3a';
    ctx.lineWidth = 1;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(900, 528 + i * 11);
      ctx.lineTo(1010, 528 + i * 11);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(955, 542, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a6d1f';
    ctx.beginPath();
    ctx.arc(955, 542, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawMbah(ctx, world, time) {
  // Mbah Sastro behind the counter: batik shirt, peci cap, white moustache.
  const bob = Math.sin(time * 1.2) * 2;
  const x = 1095;
  const y = 250 + bob;
  ctx.fillStyle = '#0f766e';
  ctx.beginPath();
  ctx.moveTo(x - 62, 480);
  ctx.quadraticCurveTo(x - 66, 360, x - 34, 330);
  ctx.lineTo(x + 34, 330);
  ctx.quadraticCurveTo(x + 66, 360, x + 62, 480);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f5e6c8';
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.arc(x - 40 + i * 20, 380 + (i % 2) * 24, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(x, y + 40, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1c22';
  ctx.beginPath();
  ctx.arc(x, y + 28, 35, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - 35, y + 22, 70, 10);
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.ellipse(x, y + 58, 20, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1c22';
  ctx.beginPath();
  ctx.arc(x - 13, y + 38, 3.5, 0, Math.PI * 2);
  ctx.arc(x + 13, y + 38, 3.5, 0, Math.PI * 2);
  ctx.fill();
  // A gentle smile under the white moustache.
  ctx.strokeStyle = '#8a4b2a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y + 68, 7, 0.2 * Math.PI, 0.8 * Math.PI);
  ctx.stroke();
  // One hand rests on the counter, holding a small cup once coffee is served.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(x - 48, 470, 12, 0, Math.PI * 2);
  ctx.fill();
  if (world.flags.served) {
    ctx.fillStyle = '#fdf6e3';
    ctx.fillRect(x - 58, 442, 20, 22);
    ctx.fillStyle = '#4a2d16';
    ctx.fillRect(x - 54, 444, 12, 5);
  }
}

function drawRani(ctx, time) {
  // Rani, the player, standing before the stall: teal jacket, ponytail.
  const x = 745;
  const sway = Math.sin(time * 1.4) * 1.5;
  ctx.fillStyle = '#2a4d6e';
  ctx.beginPath();
  ctx.moveTo(x - 30, 540);
  ctx.lineTo(x - 24, 440);
  ctx.quadraticCurveTo(x, 428, x + 24, 440);
  ctx.lineTo(x + 30, 540);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1d3550';
  ctx.fillRect(x - 30, 540, 60, 10);
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(x, 402, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2b2118';
  ctx.beginPath();
  ctx.arc(x, 392, 27, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 24, 388);
  ctx.quadraticCurveTo(x + 44, 400, x + 38, 436);
  ctx.quadraticCurveTo(x + 30, 404, x + 20, 392);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1c1c22';
  ctx.beginPath();
  ctx.arc(x - 10, 400, 3, 0, Math.PI * 2);
  ctx.arc(x + 10, 400, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a4b2a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, 412, 8, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // Arms: one pointing toward the stall when a hotspot is hovered.
  ctx.strokeStyle = '#2a4d6e';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(x - 22 + sway, 452);
  ctx.lineTo(x - 40 + sway, 500);
  ctx.moveTo(x + 22 - sway, 452);
  ctx.lineTo(x + 40 - sway, 500);
  ctx.stroke();
}

function drawHotspotMarkers(ctx, world, time, hoverId) {
  for (const spot of HOTSPOTS) {
    const hovered = hoverId === spot.id;
    const pulse = 0.55 + 0.35 * Math.sin(time * 2.4 + spot.x);
    ctx.globalAlpha = hovered ? 1 : pulse * 0.8;
    ctx.strokeStyle = PALETTE.hotspotRing;
    ctx.lineWidth = hovered ? 3.5 : 2;
    ctx.setLineDash(hovered ? [] : [8, 6]);
    roundRect(ctx, spot.x, spot.y, spot.w, spot.h, 12);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
    // A small label chip so every hotspot reads as usable in a still frame.
    // It sits below the hotspot, or above it when the dialogue box is near.
    const label = spot.label;
    ctx.font = `bold 14px ${FONT}`;
    const tw = ctx.measureText(label).width;
    const chipX = Math.min(Math.max(spot.x + spot.w / 2 - tw / 2 - 10, 8), FIELD.width - tw - 20);
    const below = spot.y + spot.h + 28 < 512;
    const chipY = below ? spot.y + spot.h + 6 : spot.y - 30;
    ctx.fillStyle = 'rgba(20, 12, 20, 0.82)';
    roundRect(ctx, chipX, chipY, tw + 20, 22, 11);
    ctx.fill();
    ctx.fillStyle = PALETTE.hotspotRing;
    ctx.fillText(label, chipX + 10, chipY + 15);
  }
}

function drawItemIcon(ctx, id, x, y, size) {
  const s = size;
  ctx.save();
  ctx.translate(x, y);
  if (id === 'coin') {
    ctx.fillStyle = '#f2c94c';
    ctx.beginPath();
    ctx.arc(s / 2, s / 2, s * 0.36, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#a67c00';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#a67c00';
    ctx.font = `bold ${Math.round(s * 0.42)}px ${FONT_DISPLAY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Rp', s / 2, s / 2 + 1);
  } else if (id === 'matches') {
    ctx.fillStyle = '#b3402e';
    ctx.fillRect(s * 0.14, s * 0.3, s * 0.72, s * 0.42);
    ctx.fillStyle = '#f5e6c8';
    ctx.fillRect(s * 0.14, s * 0.42, s * 0.72, s * 0.18);
    ctx.strokeStyle = '#e8d9b0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(s * 0.3, s * 0.3);
    ctx.lineTo(s * 0.24, s * 0.12);
    ctx.moveTo(s * 0.55, s * 0.3);
    ctx.lineTo(s * 0.62, s * 0.12);
    ctx.stroke();
  } else if (id === 'key') {
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(s * 0.32, s * 0.5, s * 0.16, 0, Math.PI * 2);
    ctx.moveTo(s * 0.46, s * 0.5);
    ctx.lineTo(s * 0.86, s * 0.5);
    ctx.moveTo(s * 0.72, s * 0.5);
    ctx.lineTo(s * 0.72, s * 0.68);
    ctx.moveTo(s * 0.84, s * 0.5);
    ctx.lineTo(s * 0.84, s * 0.68);
    ctx.stroke();
  } else if (id === 'recipe') {
    ctx.fillStyle = '#f5e6c8';
    ctx.fillRect(s * 0.2, s * 0.12, s * 0.6, s * 0.76);
    ctx.strokeStyle = '#7a5a3a';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(s * 0.28, s * (0.3 + i * 0.14));
      ctx.lineTo(s * 0.72, s * (0.3 + i * 0.14));
      ctx.stroke();
    }
  } else if (id === 'sugar') {
    ctx.fillStyle = '#a06a2c';
    ctx.beginPath();
    ctx.moveTo(s * 0.5, s * 0.16);
    ctx.quadraticCurveTo(s * 0.86, s * 0.4, s * 0.78, s * 0.78);
    ctx.quadraticCurveTo(s * 0.5, s * 0.9, s * 0.22, s * 0.78);
    ctx.quadraticCurveTo(s * 0.14, s * 0.4, s * 0.5, s * 0.16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c98f3d';
    ctx.beginPath();
    ctx.arc(s * 0.4, s * 0.42, s * 0.08, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'coffee') {
    ctx.fillStyle = '#fdf6e3';
    ctx.fillRect(s * 0.2, s * 0.34, s * 0.52, s * 0.42);
    ctx.strokeStyle = '#b87333';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(s * 0.74, s * 0.54, s * 0.12, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
    ctx.fillStyle = '#4a2d16';
    ctx.fillRect(s * 0.24, s * 0.38, s * 0.44, s * 0.1);
    ctx.strokeStyle = 'rgba(245, 240, 225, 0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(s * 0.36, s * 0.3);
    ctx.quadraticCurveTo(s * 0.42, s * 0.16, s * 0.36, s * 0.08);
    ctx.moveTo(s * 0.56, s * 0.3);
    ctx.quadraticCurveTo(s * 0.62, s * 0.16, s * 0.56, s * 0.08);
    ctx.stroke();
  }
  ctx.restore();
}

function drawDialogueBox(ctx, world) {
  const { speaker, text } = currentLine(world);
  ctx.fillStyle = 'rgba(30, 20, 32, 0.92)';
  roundRect(ctx, 24, 516, 1232, 108, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.dialogueBorder;
  ctx.lineWidth = 2;
  roundRect(ctx, 24, 516, 1232, 108, 14);
  ctx.stroke();
  ctx.fillStyle = PALETTE.hotspotRing;
  ctx.font = `bold 16px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(speaker, 48, 546);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `19px ${FONT}`;
  const rows = wrapText(ctx, text, 1180);
  rows.slice(0, 2).forEach((row, i) => ctx.fillText(row, 48, 578 + i * 26));
}

function drawInventoryStrip(ctx, world) {
  ctx.fillStyle = PALETTE.inventoryBg;
  ctx.fillRect(STRIP.x, STRIP.y, STRIP.w, STRIP.h);
  ctx.strokeStyle = 'rgba(232, 145, 90, 0.5)';
  ctx.lineWidth = 1;
  ctx.strokeRect(STRIP.x, STRIP.y, STRIP.w, STRIP.h);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `bold 15px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('TAS RANI', STRIP.x + 16, STRIP.y + 42);
  const items = stripItems(world);
  items.forEach((item, index) => {
    const r = slotRect(index);
    const selected = world.selected === item.id;
    ctx.fillStyle = selected ? 'rgba(255, 209, 102, 0.25)' : 'rgba(255, 246, 227, 0.08)';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.hotspotRing : 'rgba(245, 230, 200, 0.4)';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.stroke();
    drawItemIcon(ctx, item.id, r.x, r.y, r.w);
  });
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `13px ${FONT}`;
  const hint = world.selected
    ? `Memegang: ${ITEMS[world.selected].name} — klik hotspot untuk memakai, klik lagi untuk melepas.`
    : 'Klik barang lalu klik hotspot. Tab: pindah hotspot, Enter: pakai, 1-6: pilih barang.';
  ctx.fillText(hint, STRIP.x + 150 + items.length * 64 + 16, STRIP.y + 42);
}

function drawEnding(ctx, world, time) {
  ctx.fillStyle = 'rgba(16, 8, 24, 0.72)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  const glow = 0.7 + 0.3 * Math.sin(time * 2);
  const grad = ctx.createRadialGradient(FIELD.width / 2, 250, 10, FIELD.width / 2, 250, 190);
  grad.addColorStop(0, `rgba(255, 179, 71, ${0.5 * glow})`);
  grad.addColorStop(1, 'rgba(255, 179, 71, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(FIELD.width / 2 - 200, 50, 400, 400);
  ctx.fillStyle = '#fff3d0';
  ctx.font = `bold 54px ${FONT_DISPLAY}`;
  ctx.textAlign = 'center';
  ctx.fillText(ENDING_TITLE, FIELD.width / 2, 250);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `21px ${FONT}`;
  const rows = wrapText(ctx, ENDING_LINE, 760);
  rows.forEach((row, i) => ctx.fillText(row, FIELD.width / 2, 310 + i * 30));
  ctx.fillStyle = PALETTE.hotspotRing;
  ctx.font = `bold 18px ${FONT}`;
  ctx.fillText(`Diselesaikan dalam ${world.steps} langkah — TAMAT`, FIELD.width / 2, 400);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `15px ${FONT}`;
  ctx.fillText('Terima kasih sudah bermain Kopi Senja.', FIELD.width / 2, 440);
  ctx.textAlign = 'left';
}

/** Paint one frame of the world at logical size, at the given time. */
export function renderFrame(ctx, world, time, hover) {
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  drawSky(ctx, time);
  drawStall(ctx, time);
  drawKettle(ctx, world, time);
  drawRadio(ctx, world);
  drawSugarSack(ctx, world);
  drawDrawer(ctx, world);
  drawMbah(ctx, world, time);
  drawRani(ctx, time);
  drawHotspotMarkers(ctx, world, time, hover ? hover.id : null);
  drawDialogueBox(ctx, world);
  drawInventoryStrip(ctx, world);
  if (world.ended) drawEnding(ctx, world, time);
  // Hover label near the cursor.
  if (hover && hover.mouse) {
    const label = hover.id ? HOTSPOTS.find((s) => s.id === hover.id).label : null;
    if (label) {
      ctx.font = `bold 14px ${FONT}`;
      const tw = ctx.measureText(label).width;
      const lx = Math.min(hover.mouse.x + 16, FIELD.width - tw - 24);
      const ly = Math.max(hover.mouse.y - 30, 8);
      ctx.fillStyle = 'rgba(20, 12, 20, 0.9)';
      roundRect(ctx, lx, ly, tw + 20, 24, 12);
      ctx.fill();
      ctx.fillStyle = PALETTE.hotspotRing;
      ctx.fillText(label, lx + 10, ly + 17);
    }
  }
}
