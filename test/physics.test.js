import assert from 'node:assert/strict';
import test from 'node:test';
import { AIRPORT_MEETING, FLOOR, TOTALS, ZONES } from '../src/game/level.js';
import { advance, createRun } from '../src/game/physics.js';

test('Ваня может пройти весь маршрут, собрать подарки и прочитать все записки', () => {
  const run = createRun();
  const jumpAt = [225, 414, 606, 822, 1088, 1218, 1332, 1508, 1668, 1837, 2145, 2204, 2390];
  const visited = [];
  const notes = [];
  let nextJump = 0;

  for (let frame = 0; frame < 1400; frame++) {
    const jump = run.player.x >= jumpAt[nextJump] && run.player.grounded;
    if (jump) nextJump += 1;
    for (const event of advance(run, { direction: 1, jump })) {
      assert.notEqual(event.type, 'fall');
      assert.notEqual(event.type, 'missing-gifts');
      if (event.type === 'zone') visited.push(event.zone);
      if (event.type === 'pickup' && event.kind === 'heart') notes.push(event.note);
      if (event.type === 'reunion') {
        assert.deepEqual(visited, [1, 2]);
        assert.deepEqual(notes, [0, 1, 2, 3]);
        assert.equal(run.counts.tulip, TOTALS.tulip);
        assert.equal(run.counts.bag, TOTALS.bag);
        assert.ok(run.counts.burger > 0);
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
