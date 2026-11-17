import { clamp, overlaps } from './geometry.js';
import { ENCOUNTERS, FLOOR, SOLIDS, WORLD_END } from './level.js';

export const TRIDENT = { x: 113, y: 170 };
const ENEMY_HEIGHT = 40;
const ALERT_RANGE = 128;
const SHOT_WARNING = 27;
const SHOT_INTERVAL = 115;
const ATTACK_DURATION = 23;
const ATTACK_WINDUP = 3;
const ATTACK_ACTIVE = 10;
const HIT_IMMUNITY = 54;
const SHOT_RADIUS = 5;

export function createCombat() {
  return {
    armed: false,
    attackEnds: 0,
    attackFacing: 1,
    invulnerableUntil: 0,
    enemies: ENCOUNTERS.map(({ x, coffee }) => ({
      x,
      coffee,
      y: FLOOR - ENEMY_HEIGHT,
      w: 22,
      h: ENEMY_HEIGHT,
      facing: -1,
      nextShot: null,
      lastShot: -Infinity,
      defeated: false,
    })),
    shots: [],
  };
}

export function resetCombatPosition(combat) {
  combat.attackEnds = 0;
  combat.invulnerableUntil = 0;
  combat.shots = [];
  for (const enemy of combat.enemies) {
    enemy.nextShot = null;
    enemy.lastShot = -Infinity;
  }
}

export function hasCombatThreat(combat, player) {
  const center = player.x + player.w / 2;
  return (
    combat.enemies.some((enemy) => !enemy.defeated && enemy.nextShot !== null) ||
    combat.shots.some((shot) => !shot.reflected && Math.abs(shot.x - center) <= ALERT_RANGE)
  );
}

export function thrust(combat, player, frame) {
  if (frame >= combat.attackEnds) return null;
  const elapsed = ATTACK_DURATION - (combat.attackEnds - frame);
  const facing = combat.attackFacing;
  const active = elapsed >= ATTACK_WINDUP && elapsed < ATTACK_WINDUP + ATTACK_ACTIVE;
  const extension = Math.round(
    20 *
      Math.min(
        elapsed / ATTACK_WINDUP,
        1,
        (ATTACK_DURATION - elapsed) / (ATTACK_DURATION - ATTACK_WINDUP - ATTACK_ACTIVE),
      ),
  );
  const edge = facing === 1 ? player.x + player.w : player.x;
  const y = player.y + 15;

  return {
    edge,
    y,
    facing,
    extension,
    active,
    hitbox: {
      x: facing === 1 ? edge - 2 : edge - extension - 2,
      y: y - 6,
      w: extension + 4,
      h: 12,
    },
  };
}

function hitPlayer(combat, player, frame, direction, events) {
  if (frame < combat.invulnerableUntil) return;
  combat.invulnerableUntil = frame + HIT_IMMUNITY;
  player.vx = direction * 4.1;
  player.vy = Math.min(player.vy, -2.4);
  player.grounded = false;
  events.push({ type: 'combat-hit', x: player.x + player.w / 2, y: player.y + 15 });
}

function updateEnemy(combat, enemy, player, frame, hitbox, events) {
  if (enemy.defeated) return;
  if (hitbox && overlaps(enemy, hitbox)) {
    enemy.defeated = true;
    events.push({
      type: 'defeat',
      x: enemy.x + enemy.w / 2,
      y: enemy.y + 12,
      coffee: enemy.coffee,
    });
    return;
  }

  const delta = player.x + player.w / 2 - (enemy.x + enemy.w / 2);
  enemy.facing = Math.sign(delta) || enemy.facing;
  if (Math.abs(delta) > ALERT_RANGE) {
    enemy.nextShot = null;
    return;
  }
  enemy.nextShot ??= frame + SHOT_WARNING;
  if (frame >= enemy.nextShot) {
    enemy.nextShot = frame + SHOT_INTERVAL;
    enemy.lastShot = frame;
    combat.shots.push({
      x: enemy.facing === -1 ? enemy.x - SHOT_RADIUS : enemy.x + enemy.w + SHOT_RADIUS,
      y: FLOOR - 17,
      vx: enemy.facing * 3.1,
      reflected: false,
      expires: frame + 130,
    });
    events.push({ type: 'shot' });
  }
  if (overlaps(enemy, player)) hitPlayer(combat, player, frame, enemy.facing, events);
}

export function advanceCombat(combat, player, frame, attack, events) {
  if (
    !combat.armed &&
    overlaps(player, { x: TRIDENT.x - 9, y: TRIDENT.y - 15, w: 18, h: 30 })
  ) {
    combat.armed = true;
    events.push({ type: 'weapon', ...TRIDENT });
  }
  if (attack && combat.armed && frame >= combat.attackEnds) {
    combat.attackEnds = frame + ATTACK_DURATION;
    combat.attackFacing = player.facing;
    events.push({ type: 'attack' });
  }

  const strike = thrust(combat, player, frame);
  const hitbox = strike?.active ? strike.hitbox : null;
  for (const enemy of combat.enemies) updateEnemy(combat, enemy, player, frame, hitbox, events);

  combat.shots = combat.shots.filter((shot) => {
    shot.x += shot.vx;
    if (frame >= shot.expires || shot.x < 0 || shot.x > WORLD_END) return false;
    const area = {
      x: shot.x - SHOT_RADIUS,
      y: shot.y - SHOT_RADIUS,
      w: SHOT_RADIUS * 2,
      h: SHOT_RADIUS * 2,
    };

    if (!shot.reflected && hitbox && overlaps(hitbox, area)) {
      shot.reflected = true;
      shot.vx = strike.facing * 5.4;
      const tip = strike.edge + strike.facing * (strike.extension + SHOT_RADIUS);
      shot.x = clamp(tip, 0, WORLD_END);
      events.push({ type: 'reflect', x: shot.x, y: shot.y });
      return true;
    }
    if (SOLIDS.some((solid) => overlaps(solid, area))) return false;
    if (shot.reflected) {
      return !combat.enemies.some((enemy) => !enemy.defeated && overlaps(enemy, area));
    }
    if (overlaps(player, area)) {
      hitPlayer(combat, player, frame, Math.sign(shot.vx), events);
      return false;
    }
    return true;
  });
}
