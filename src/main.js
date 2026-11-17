import './styles.css';
import { paintCover, paintReunion, paintRun } from './art/renderer.js';
import { hasCombatThreat } from './game/combat.js';
import { createInput } from './game/input.js';
import { TOTALS } from './game/level.js';
import { advance, createRun } from './game/physics.js';
import { createSound } from './game/sound.js';
import { createInterface } from './ui/interface.js';
import { mount } from './ui/layout.js';

const app = document.querySelector('#app');
mount(app);
const ui = createInterface(app);
const context = ui.canvas.getContext('2d', { alpha: false });
context.imageSmoothingEnabled = false;
const sound = createSound();
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
const input = createInput(app, () => mode === 'playing');

let mode = 'menu';
let run = createRun();
let sparks = [];
let lastFrame = 0;
let elapsed = 0;
let reunionStarted = 0;
let reunionCaption = '';

ui.stage.tabIndex = -1;
ui.zone(0);
ui.counts(run.counts);
ui.energy(run.energy);

function changeMode(next) {
  input.clear();
  elapsed = 0;
  mode = next;
  ui.mode(mode);
  sound.setMode(mode);
}

async function startSound(cue) {
  try {
    const enabled = await sound.start();
    ui.setSound(enabled);
    if (enabled && cue) sound.play(cue);
  } catch {
    ui.setSound(false);
  }
}

function resetRun() {
  run = createRun();
  sound.setCombat(false);
  sparks = [];
  ui.weapon(false);
  ui.zone(0);
  ui.counts(run.counts);
  ui.energy(run.energy);
}

function begin() {
  resetRun();
  ui.intro();
  changeMode('intro');
  void startSound('start');
}

function pause() {
  ui.paused();
  changeMode('paused');
}

function missingGifts() {
  const needsTulips = run.counts.tulip < TOTALS.tulip;
  const needsBag = !run.counts.bag;
  const gifts = [
    needsTulips ? `тюльпаны (${run.counts.tulip} из ${TOTALS.tulip})` : '',
    needsBag ? 'пакет LEGO' : '',
  ].filter(Boolean);
  ui.toast(`Лена уже здесь! Вернись за подарками: ${gifts.join(' и ')}. ←`);
}

function handle(event, time) {
  switch (event.type) {
    case 'weapon':
      ui.weapon(true);
      ui.toast('Трезубец найден! F или «Удар»', 'weapon');
      sparks.push({ ...event, kind: event.type, age: 0 });
      sound.play(event.type);
      break;
    case 'attack':
    case 'shot':
      sound.play(event.type);
      break;
    case 'reflect':
    case 'defeat':
    case 'combat-hit':
    case 'coffee':
      sparks.push({ ...event, kind: event.type, age: 0 });
      sound.play(event.type);
      if (event.type === 'combat-hit' || event.type === 'coffee') ui.energy(run.energy);
      break;
    case 'exhausted':
      ui.exhausted();
      changeMode('exhausted');
      sound.play('exhausted');
      break;
    case 'jump':
      sound.play('jump');
      break;
    case 'pickup':
      sparks.push({ ...event, age: 0 });
      ui.counts(run.counts);
      sound.play(event.kind);
      if (event.kind === 'heart') {
        ui.note(event.note);
        changeMode('note');
      }
      break;
    case 'zone':
      ui.zone(event.zone);
      break;
    case 'fall':
      sound.play('fall');
      ui.toast('Ваня вернулся в начало участка.');
      break;
    case 'missing-gifts':
      missingGifts();
      break;
    case 'reunion':
      reunionStarted = time;
      reunionCaption = '';
      changeMode('reunion');
      sound.play('reunion');
      break;
  }
}

function drawReunion(time) {
  const duration = time - reunionStarted;
  paintReunion(context, duration, motion.matches);
  if (mode === 'complete') return;
  const line =
    duration < 1280
      ? 'Лена!'
      : duration < 2050
        ? 'Это тебе. Люблю тебя!'
        : duration < 2750
          ? 'Я так скучала!'
          : 'Наконец-то вместе';
  if (line !== reunionCaption) {
    ui.caption(line);
    reunionCaption = line;
  }
  if (duration > 4700) {
    ui.complete();
    changeMode('complete');
  }
}

function frame(time) {
  const delta = Math.min(time - lastFrame, 50);
  lastFrame = time;
  if (mode === 'playing') {
    elapsed += delta;
    while (elapsed >= 1000 / 60 && mode === 'playing') {
      elapsed -= 1000 / 60;
      const events = advance(run, input.sample());
      sound.setCombat(hasCombatThreat(run.combat, run.player));
      for (const event of events) handle(event, time);
      sparks.forEach((spark) => {
        spark.age += 1;
      });
      sparks = sparks.filter((spark) => spark.age < 28);
    }
  }

  if (mode === 'menu' || mode === 'intro') paintCover(context, motion.matches ? 0 : time);
  else if (mode === 'reunion' || mode === 'complete') drawReunion(time);
  else paintRun(context, run, sparks);
  requestAnimationFrame(frame);
}

ui.start.addEventListener('click', begin);
ui.pause.addEventListener('click', pause);
ui.sound.addEventListener('click', async () => {
  ui.sound.disabled = true;
  try {
    ui.setSound(await sound.toggle());
  } catch {
    ui.setSound(false);
  } finally {
    ui.sound.disabled = false;
  }
});
ui.cardButton.addEventListener('click', () => {
  if (mode === 'complete') begin();
  else {
    if (mode === 'exhausted') resetRun();
    changeMode('playing');
    void startSound();
  }
});
ui.cardSecondary.addEventListener('click', () => {
  resetRun();
  changeMode('menu');
});
window.addEventListener('keydown', (event) => {
  if (event.code === 'Escape') {
    if (mode === 'playing') pause();
    else if (mode === 'paused') changeMode('playing');
  }
  if (
    ['intro', 'note', 'paused', 'exhausted', 'complete'].includes(mode) &&
    event.code === 'Tab'
  ) {
    event.preventDefault();
    const next =
      !ui.cardSecondary.hidden && document.activeElement === ui.cardButton
        ? ui.cardSecondary
        : ui.cardButton;
    next.focus();
  }
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && mode === 'playing') pause();
  sound.syncVolume();
});
requestAnimationFrame(frame);
