import { advanceCombat, createCombat, resetCombatPosition } from './combat.js';
import { clamp, overlaps } from './geometry.js';
import {
  AIRPORT_MEETING,
  FLOOR,
  ITEMS,
  MAX_ENERGY,
  SOLIDS,
  TOTALS,
  WIDTH,
  WORLD_END,
  ZONES,
  zoneAt,
} from './level.js';

const SPEED_BY_ENERGY = [0, 1.9, 2.2, 2.5];
const GRAVITY = 0.29;
const JUMP = 6.05;
const JUMP_GRACE = 6;
const ACCELERATION = 0.48;

function spawn(x) {
  return { x, y: FLOOR - 30, w: 13, h: 30, vx: 0, vy: 0, grounded: true, facing: 1 };
}

export function createRun() {
  return {
    player: spawn(ZONES[0].checkpoint),
    camera: 0,
    zone: 0,
    checkpoint: 0,
    frame: 0,
    collected: new Set(),
    counts: { burger: 0, tulip: 0, heart: 0, bag: 0 },
    energy: MAX_ENERGY,
    coffees: [],
    combat: createCombat(),
    coyote: JUMP_GRACE,
    buffer: 0,
    atGate: false,
  };
}

export const hasGifts = (run) =>
  run.counts.tulip === TOTALS.tulip && run.counts.bag === TOTALS.bag;

function move(player, axis) {
  player[axis] += axis === 'x' ? player.vx : player.vy;
  for (const solid of SOLIDS) {
    if (!overlaps(player, solid)) continue;
    if (axis === 'x') {
      player.x = player.vx > 0 ? solid.x - player.w : solid.x + solid.w;
      player.vx = 0;
    } else {
      player.grounded = player.vy > 0;
      player.y = player.grounded ? solid.y - player.h : solid.y + solid.h;
      player.vy = 0;
    }
  }
}

function updateEnergy(run, events) {
  if (events.some((event) => event.type === 'combat-hit')) {
    run.energy -= 1;
    if (run.energy === 0) {
      events.push({ type: 'exhausted' });
      return;
    }
  }

  for (const event of events) {
    if (event.type !== 'defeat') continue;
    const missing = MAX_ENERGY - run.energy;
    for (const x of event.coffee.slice(0, missing)) run.coffees.push({ x, y: FLOOR - 16 });
  }

  run.coffees = run.coffees.filter(({ x, y }) => {
    if (
      run.energy === MAX_ENERGY ||
      !overlaps(run.player, { x: x - 8, y: y - 12, w: 16, h: 24 })
    ) {
      return true;
    }
    run.energy += 1;
    events.push({ type: 'coffee', x, y });
    return false;
  });
}

export function advance(run, { direction = 0, jump = false, attack = false } = {}) {
  if (run.energy === 0) return [];
  run.frame += 1;
  const player = run.player;
  const events = [];
  const target = direction * SPEED_BY_ENERGY[run.energy];
  if (direction) player.facing = direction;
  player.vx += clamp(target - player.vx, -ACCELERATION, ACCELERATION);

  run.coyote = player.grounded ? JUMP_GRACE : Math.max(0, run.coyote - 1);
  run.buffer = jump ? JUMP_GRACE : Math.max(0, run.buffer - 1);
  if (run.coyote && run.buffer) {
    player.vy = -JUMP;
    run.coyote = 0;
    run.buffer = 0;
    events.push({ type: 'jump' });
  }

  move(player, 'x');
  player.x = clamp(player.x, 5, WORLD_END - player.w - 5);
  player.grounded = false;
  player.vy = Math.min(player.vy + GRAVITY, 8);
  move(player, 'y');

  if (player.y > FLOOR + 33) {
    run.player = spawn(ZONES[run.checkpoint].checkpoint);
    run.buffer = 0;
    run.coyote = JUMP_GRACE;
    run.camera = clamp(run.player.x - WIDTH * 0.37, 0, WORLD_END - WIDTH);
    resetCombatPosition(run.combat);
    events.push({ type: 'fall' });
  }

  const zone = zoneAt(run.player.x);
  if (zone !== run.zone) {
    run.zone = zone;
    run.checkpoint = Math.max(run.checkpoint, zone);
    events.push({ type: 'zone', zone });
  }

  for (const item of ITEMS) {
    if (run.collected.has(item.id)) continue;
    if (!overlaps(run.player, { x: item.x - 9, y: item.y - 10, w: 18, h: 20 })) continue;
    run.collected.add(item.id);
    run.counts[item.kind] += 1;
    events.push({ type: 'pickup', kind: item.kind, note: item.note, x: item.x, y: item.y });
  }

  advanceCombat(run.combat, run.player, run.frame, attack, events);
  updateEnergy(run, events);

  const targetCamera = clamp(run.player.x - WIDTH * 0.37, 0, WORLD_END - WIDTH);
  run.camera += (targetCamera - run.camera) * 0.14;
  if (run.energy === 0) return events;

  if (run.player.x >= AIRPORT_MEETING) {
    if (hasGifts(run)) {
      events.push({ type: 'reunion' });
    } else if (!run.atGate) {
      events.push({ type: 'missing-gifts' });
    }
    run.atGate = true;
  } else {
    run.atGate = false;
  }
  return events;
}
