import { thrust, TRIDENT } from '../game/combat.js';
import { AIRPORT_MEETING, FLOOR, HEIGHT, ITEMS, PLATFORMS, WIDTH } from '../game/level.js';
import { paintEnemy, paintShot, paintTrident } from './combat.js';
import { character, icon, rect } from './pixels.js';
import { background, frontDoor, landmarks, sign } from './scenery.js';

const sparkColors = {
  burger: '#fff1a3',
  tulip: '#fff3ae',
  heart: '#ffa0b0',
  bag: '#ffe585',
  weapon: '#ffae96',
  reflect: '#ffe68d',
  defeat: '#cba4fa',
  'combat-hit': '#ff9a9e',
  coffee: '#ffd38a',
};

function platform(ctx, { x: worldX, y, w, h, kind }, camera) {
  const x = worldX - camera;
  if (x + w < 0 || x > WIDTH) return;
  if (kind === 'brick') {
    rect(ctx, '#7b566f', x, y, w, h);
    rect(ctx, '#cc9990', x, y, w, 2);
    for (let dx = 2; dx < w - 8; dx += 12) {
      rect(ctx, '#a77582', x + dx, y + 3, 9, 3);
    }
  } else if (kind === 'luggage') {
    rect(ctx, '#4c425e', x + w / 2 - 4, y - 3, 8, 4);
    rect(ctx, '#55415c', x, y, w, h);
    rect(ctx, '#a37589', x + 2, y + 2, w - 5, h - 4);
    rect(ctx, '#c18c98', x + 5, y + 2, 2, h - 4);
    rect(ctx, '#c18c98', x + w - 10, y + 2, 2, h - 4);
  } else {
    rect(ctx, '#7c5367', x, y, w, h);
    rect(ctx, kind === 'crate' ? '#a96f69' : '#c38b92', x + 2, y + 2, w - 4, h - 4);
    rect(ctx, '#e3ad96', x + 2, y + 2, w - 4, 2);
    for (let dx = 5; dx < w - 6; dx += 6) {
      rect(ctx, kind === 'crate' ? '#875e63' : '#f0bd91', x + dx, y + 6, 3, h - 9);
    }
  }
}

function shadow(ctx, x, width) {
  rect(ctx, '#947185', x + 2, FLOOR - 1, width, 1);
  rect(ctx, '#a6838d', x, FLOOR, width + 4, 1);
}

function paintSleepingVanya(ctx, x, feet) {
  shadow(ctx, x - 5, 28);
  ctx.save();
  ctx.translate(Math.round(x - 6), Math.round(feet - 13));
  ctx.rotate(Math.PI / 2);
  character(ctx, 'vanya', 0, 0);
  ctx.restore();
  ctx.save();
  ctx.fillStyle = '#ffeac2';
  ctx.font = 'bold 8px monospace';
  ctx.fillText('z', Math.round(x + 18), Math.round(feet - 18));
  ctx.fillText('z', Math.round(x + 25), Math.round(feet - 25));
  ctx.restore();
}

function paintVanya(ctx, { camera, player, frame, combat, energy }) {
  const x = player.x - camera;
  if (energy === 0) {
    paintSleepingVanya(ctx, x, Math.min(FLOOR, player.y + player.h));
    return;
  }
  const strike = thrust(combat, player, frame);
  const facing = strike?.facing ?? player.facing;
  if (player.grounded && player.y + player.h === FLOOR) shadow(ctx, x, 12);
  const moving = Math.abs(player.vx) > 0.4 && player.grounded;
  ctx.save();
  if (frame < combat.invulnerableUntil && frame % 9 < 4) ctx.globalAlpha = 0.55;
  character(ctx, 'vanya', x - 1, player.y + player.h, {
    facing,
    step: moving ? [-1, 0, 2, 0][Math.floor(frame / 5) % 4] : 0,
    jump: !player.grounded,
  });
  if (strike) {
    const tip = strike.edge + facing * (strike.extension + 1) - camera;
    paintTrident(ctx, tip, strike.y, facing);
    const forward = Math.min(8, Math.round(strike.extension * 0.4));
    const armX = strike.edge - camera - (facing === 1 ? 4 : forward);
    rect(ctx, '#393644', armX, strike.y - 2, forward + 4, 4);
    rect(ctx, '#efb39d', armX + (facing === 1 ? forward + 2 : -2), strike.y - 2, 2, 3);
  } else if (combat.armed) {
    paintTrident(ctx, x + (facing === 1 ? player.w + 3 : -3), player.y + 4);
  }
  ctx.restore();
}

export function paintCover(ctx, time) {
  background(ctx, 0, 0, true);
  shadow(ctx, 302, 40);
  character(ctx, 'vanya', 300, FLOOR, { zoom: 3 });
  icon(ctx, 'tulip', 350, 166 + Math.round(Math.sin(time / 470)), 2);
  icon(ctx, 'burger', 390, 171 - Math.round(Math.sin(time / 510)), 2);
  rect(ctx, '#ffe8ad', 368, 163, 3, 1);
  rect(ctx, '#ffe8ad', 369, 162, 1, 3);
}

export function paintRun(ctx, run, sparks) {
  const { camera, frame, zone, combat, coffees } = run;
  background(ctx, camera, zone);
  if (camera < 77) frontDoor(ctx, camera);
  landmarks(ctx, camera);
  if (camera < 75) sign(ctx, 23 - camera, 158, 'DOM', 26);
  for (const solid of PLATFORMS) platform(ctx, solid, camera);
  for (const item of ITEMS) {
    if (run.collected.has(item.id) || item.x < camera - 10 || item.x > camera + WIDTH + 10) {
      continue;
    }
    const bob = Math.round(Math.sin((frame + item.x) / 13) * 2);
    const widthOffset = item.kind === 'tulip' ? 7 : 9;
    icon(ctx, item.kind, item.x - camera - widthOffset, item.y - 8 + bob, 2);
    if (item.kind !== 'burger' && (frame + item.x) % 45 < 21) {
      rect(ctx, '#fff0a9', item.x - camera + 10, item.y - 12, 3, 1);
      rect(ctx, '#fff0a9', item.x - camera + 11, item.y - 13, 1, 3);
    }
  }
  for (const coffee of coffees) {
    const x = coffee.x - camera;
    if (x < -10 || x > WIDTH + 10) continue;
    const bob = Math.round(Math.sin((frame + coffee.x) / 11) * 2);
    icon(ctx, 'coffee', x - 9, coffee.y - 10 + bob, 2);
    rect(ctx, '#fff2a4', x + 11, coffee.y - 10 + bob, 3, 1);
    rect(ctx, '#fff2a4', x + 12, coffee.y - 11 + bob, 1, 3);
  }
  if (!combat.armed) {
    paintTrident(
      ctx,
      TRIDENT.x - camera,
      TRIDENT.y - 15 + Math.round(Math.sin(frame / 10) * 2),
    );
  }
  for (const enemy of combat.enemies) {
    if (!enemy.defeated && enemy.x + enemy.w >= camera && enemy.x <= camera + WIDTH) {
      paintEnemy(ctx, enemy, camera, frame);
    }
  }
  for (const shot of combat.shots) paintShot(ctx, shot, camera);

  paintVanya(ctx, run);
  const lenaX = AIRPORT_MEETING + 33 - camera;
  if (lenaX < WIDTH) {
    shadow(ctx, lenaX, 12);
    character(ctx, 'lena', lenaX, FLOOR, { facing: -1 });
    icon(ctx, 'heart', lenaX + 3, 142 + Math.round(Math.sin(frame / 15) * 2));
  }

  for (const spark of sparks) {
    for (let i = 0; i < 6; i++) {
      const angle = i * (Math.PI / 3);
      const distance = spark.age * 0.68 + 2;
      rect(
        ctx,
        sparkColors[spark.kind],
        spark.x - camera + Math.cos(angle) * distance,
        spark.y + Math.sin(angle) * distance - spark.age * 0.3,
        spark.age < 12 ? 2 : 1,
        spark.age < 12 ? 2 : 1,
      );
    }
  }
}

export function paintReunion(ctx, time, reducedMotion) {
  background(ctx, 160, 2, true);
  const walk = reducedMotion ? 1 : Math.min(time / 1300, 1);
  const close = reducedMotion
    ? Number(time >= 2500)
    : Math.min(Math.max((time - 1850) / 650, 0), 1);
  const lean = reducedMotion
    ? Number(time > 2750)
    : Math.min(Math.max((time - 2600) / 250, 0), 1);
  const x = 144 + walk * 57 + close * 15 + lean * 4;
  const lenaX = 285 - walk * 31 - close * 7 - lean * 4;
  const kiss = time > 2750;
  shadow(ctx, x, 33);
  shadow(ctx, lenaX, 33);
  const walking = walk < 1 || (close > 0 && close < 1);
  const step = walking ? [0, 2, 0, -1][Math.floor(time / 90) % 4] : 0;
  character(ctx, 'vanya', x, FLOOR, { zoom: 3, step, embrace: close === 1 });
  character(ctx, 'lena', lenaX, FLOOR, { zoom: 3, facing: -1, step, embrace: close === 1 });
  if (time >= 1300 && close < 1) {
    icon(ctx, 'tulip', 234, 131, 2);
    icon(ctx, 'tulip', 244, 127, 2);
    icon(ctx, 'tulip', 251, 132, 2);
    icon(ctx, 'bag', 247, 154, 2);
  }
  if (kiss) {
    icon(ctx, 'heart', 251, 76 - (reducedMotion ? 0 : Math.sin(time / 230) * 2), 3);
    icon(ctx, 'heart', 232, 86, 1);
    icon(ctx, 'heart', 284, 87, 1);
  }
  rect(ctx, '#f8d0ae', 0, HEIGHT - 1, WIDTH, 1);
}
