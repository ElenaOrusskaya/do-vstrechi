import assert from 'node:assert/strict';
import test from 'node:test';
import { AIRPORT_MEETING, FLOOR, MAX_ENERGY, TOTALS, ZONES } from '../src/game/level.js';
import { advance, createRun } from '../src/game/physics.js';

function approachFirstShot() {
  const run = createRun();
  const events = [];
  while (run.player.x < 123) events.push(...advance(run, { direction: 1 }));
  while (!run.combat.shots.length && run.frame < 75) events.push(...advance(run));
  assert.ok(events.some((event) => event.type === 'weapon'));
  assert.ok(events.some((event) => event.type === 'shot'));
  return run;
}

test('колющий удар отражает сообщение, а попадание вблизи побеждает противника', () => {
  const run = approachFirstShot();
  while (run.combat.shots[0].x > run.player.x + 38) advance(run);

  const parry = [];
  for (let frame = 0; frame < 7; frame++) parry.push(...advance(run, { attack: true }));
  assert.equal(parry.filter((event) => event.type === 'reflect').length, 1);
  assert.ok(run.combat.shots[0].reflected && run.combat.shots[0].vx > 0);
  assert.equal(run.combat.enemies[0].defeated, false);

  for (let frame = 0; frame < 38; frame++) advance(run, { direction: 1, attack: true });
  assert.equal(run.combat.enemies[0].defeated, true);
});

test('вовремя начатый прыжок проходит над сообщением без урона', () => {
  const run = approachFirstShot();
  while (run.combat.shots[0].x > run.player.x + 42) advance(run);
  const events = advance(run, { jump: true });
  for (let frame = 0; frame < 35; frame++) events.push(...advance(run));
  assert.ok(events.some((event) => event.type === 'jump'));
  assert.ok(!events.some((event) => event.type === 'combat-hit'));
  assert.ok(run.combat.shots[0].x < run.player.x);
});

test('три попадания опустошают энергию и останавливают игру', () => {
  const run = approachFirstShot();
  assert.equal(run.energy, MAX_ENERGY);
  const remaining = [];
  const exhausted = [];
  for (let frame = 0; frame < 390; frame++) {
    for (const event of advance(run)) {
      if (event.type === 'combat-hit') remaining.push(run.energy);
      if (event.type === 'exhausted') exhausted.push(event);
    }
  }
  assert.deepEqual(remaining, [2, 1, 0]);
  assert.equal(exhausted.length, 1);
  const position = run.player.x;
  assert.deepEqual(advance(run, { direction: 1, jump: true, attack: true }), []);
  assert.equal(run.player.x, position);
});

test('с потерей бамблов Ваня движется медленнее', () => {
  const positions = [1, 2, MAX_ENERGY].map((energy) => {
    const run = createRun();
    run.energy = energy;
    for (let frame = 0; frame < 12; frame++) advance(run, { direction: 1 });
    return run.player.x;
  });
  assert.ok(positions[0] < positions[1] && positions[1] < positions[2]);
});

test('победа оставляет столько порций бамбла, сколько не хватает', () => {
  for (const energy of [1, 2, MAX_ENERGY]) {
    const run = createRun();
    run.energy = energy;
    run.combat.armed = true;
    run.player.x = 180;
    for (let frame = 0; frame < 10; frame++) advance(run, { attack: true });
    assert.equal(run.combat.enemies[0].defeated, true);
    assert.equal(run.energy, energy);
    assert.equal(run.coffees.length, MAX_ENERGY - energy);
    for (const coffee of run.coffees) {
      run.player.x = coffee.x;
      assert.ok(advance(run).some((event) => event.type === 'coffee'));
    }
    assert.equal(run.energy, MAX_ENERGY);
    assert.deepEqual(run.coffees, []);
  }
});

test('Ваня может пройти весь маршрут, собрать подарки и прочитать все записки', () => {
  const run = createRun();
  const jumpAt = [225, 414, 606, 822, 1088, 1218, 1332, 1508, 1668, 1837, 2145, 2204, 2390];
  const visited = [];
  const notes = [];
  let coffees = 0;
  let nextJump = 0;

  for (let frame = 0; frame < 1400; frame++) {
    const jump = run.player.x >= jumpAt[nextJump] && run.player.grounded;
    if (jump) nextJump += 1;
    for (const event of advance(run, { direction: 1, jump, attack: true })) {
      assert.notEqual(event.type, 'fall');
      assert.notEqual(event.type, 'missing-gifts');
      if (event.type === 'zone') visited.push(event.zone);
      if (event.type === 'pickup' && event.kind === 'heart') notes.push(event.note);
      if (event.type === 'coffee') coffees += 1;
      if (event.type === 'reunion') {
        assert.deepEqual(visited, [1, 2]);
        assert.deepEqual(notes, [0, 1, 2, 3]);
        assert.equal(run.counts.tulip, TOTALS.tulip);
        assert.equal(run.counts.bag, TOTALS.bag);
        assert.ok(run.counts.burger > 0);
        assert.ok(coffees > 0);
        return;
      }
    }
  }

  assert.fail('Ваня не дошёл до Лены');
});

test('падение возвращает на контрольную точку и сохраняет собранные предметы', () => {
  const run = createRun();
  run.player.x = 155;
  advance(run);
  run.player.x = ZONES[1].checkpoint;
  advance(run);
  run.player.y = FLOOR + 40;
  assert.ok(advance(run).some((event) => event.type === 'fall'));
  assert.equal(run.player.x, ZONES[1].checkpoint);
  assert.equal(run.counts.burger, 1);
  assert.equal(run.collected.size, 1);
});

test('в зале прилёта игра подсказывает вернуться за пропущенными подарками', () => {
  const run = createRun();
  run.player.x = AIRPORT_MEETING;
  const events = advance(run);
  assert.ok(events.some((event) => event.type === 'missing-gifts'));
  assert.ok(!events.some((event) => event.type === 'reunion'));
  assert.deepEqual(advance(run), []);
});
