import { MAX_ENERGY, NOTES, TOTALS, ZONES } from '../game/level.js';
import { drawIcons, drawTitle } from '../art/pixels.js';
import { iconMarkup } from './layout.js';

export function createInterface(root) {
  const select = (selector) => root.querySelector(selector);
  const game = select('.game');
  const stage = select('.stage');
  const sound = select('[data-sound]');
  const overlay = select('.overlay');
  const cardButton = select('[data-card-button]');
  const cardSecondary = select('[data-card-secondary]');
  const toast = select('[data-toast]');
  const caption = select('[data-caption]');
  const start = select('[data-start]');
  const pause = select('[data-pause]');
  const touch = select('.touch-controls');
  const attack = select('[data-input="attack"]');
  const touchTip = select('.control-touch');
  const cover = select('.cover');
  const top = select('.stage-top');
  const details = select('.details');
  const energy = select('[data-energy]');
  const cups = energy.querySelectorAll('.pixel-icon');
  let toastTimer;

  drawIcons(root);
  drawTitle(select('.title-art'));

  function mode(name) {
    stage.dataset.mode = name;
    cover.hidden = name !== 'menu';
    top.hidden = name !== 'playing';
    caption.hidden = name !== 'reunion';
    touch.hidden = name !== 'playing';
    overlay.hidden = !['intro', 'note', 'paused', 'exhausted', 'complete'].includes(name);
    sound.inert = !overlay.hidden;
    details.inert = !overlay.hidden;
    if (name !== 'playing') {
      window.clearTimeout(toastTimer);
      toast.hidden = true;
    }

    if (!overlay.hidden) {
      cardButton.focus({ preventScroll: true });
      overlay.scrollIntoView({ block: 'nearest' });
    } else if (name === 'menu') {
      start.focus({ preventScroll: true });
    } else if (name === 'playing') {
      stage.focus({ preventScroll: true });
      if (touch.getClientRects().length) game.scrollIntoView({ block: 'nearest' });
    }
  }

  function card({ icon, kicker, title, body, action, secondary = false }) {
    const graphic = select('[data-card-icon]');
    graphic.innerHTML = iconMarkup(icon);
    drawIcons(graphic);
    select('[data-card-kicker]').textContent = kicker;
    select('#card-title').textContent = title;
    select('#card-body').textContent = body;
    cardButton.textContent = action;
    cardSecondary.hidden = !secondary;
  }

  return {
    stage,
    start,
    pause,
    sound,
    cardButton,
    cardSecondary,
    canvas: select('.scene'),
    mode,
    energy(value) {
      energy.setAttribute('aria-valuenow', String(value));
      energy.setAttribute('aria-valuetext', `${value} из ${MAX_ENERGY} порций бамбла`);
      cups.forEach((cup, index) => cup.classList.toggle('is-empty', index >= value));
    },
    weapon(armed) {
      attack.disabled = !armed;
      touchTip.textContent = armed
        ? 'Отражай сферы кнопкой «Удар» или перепрыгивай их.'
        : 'Найди трезубец, чтобы открыть «Удар»';
    },
    intro() {
      card({
        icon: 'home',
        kicker: 'Новый Белград',
        title: '17 ноября 2025 года',
        body: 'Ваня выходит из дома после трёх утренних бамблов. Лена сегодня прилетает в Белград! По дороге собери три жёлтых тюльпана и забери пакет LEGO для неё.',
        action: 'В путь',
      });
    },
    note(index) {
      card({
        icon: 'heart',
        kicker: `Записка от Лены · ${index + 1} из ${NOTES.length}`,
        ...NOTES[index],
        action: 'Дальше',
      });
    },
    paused() {
      card({
        icon: 'pause',
        kicker: 'До встречи!',
        title: 'Пауза',
        body: 'Ваня немного передохнёт. Лена ждёт.',
        action: 'Продолжить',
        secondary: true,
      });
    },
    exhausted() {
      card({
        icon: 'coffee',
        kicker: 'Энергия · 0 / 3',
        title: 'Ваня уснул',
        body: 'Что-то я устал. Недостаток бамбла в крови.',
        action: 'Начать сначала',
      });
    },
    complete() {
      card({
        icon: 'heart',
        kicker: 'С годовщиной, любимый!',
        title: 'Наша игра только началась',
        body: 'Как же я рада, что тогда прилетела к тебе. Я бы снова выбрала тот рейс, тот день и тебя. С любовью, твоя Лена.',
        action: 'Сыграть ещё раз',
      });
    },
    zone(index) {
      select('[data-location]').textContent = ZONES[index].subtitle;
      for (const button of root.querySelectorAll('[data-zone]')) {
        const current = Number(button.dataset.zone) === index;
        if (current) button.setAttribute('aria-current', 'step');
        else button.removeAttribute('aria-current');
      }
    },
    counts(counts) {
      for (const [kind, value] of Object.entries(counts)) {
        const stat = select(`[data-count="${kind}"]`);
        stat.textContent = kind === 'burger' ? String(value) : `${value} / ${TOTALS[kind]}`;
        stat.closest('.stat').classList.toggle('is-complete', value === TOTALS[kind]);
      }
    },
    toast(message, kind = '') {
      window.clearTimeout(toastTimer);
      toast.textContent = message;
      toast.dataset.kind = kind;
      toast.hidden = false;
      toastTimer = window.setTimeout(() => {
        toast.hidden = true;
      }, 3600);
    },
    caption(message) {
      caption.textContent = message;
    },
    setSound(enabled) {
      sound.setAttribute('aria-pressed', String(enabled));
      sound.setAttribute('aria-label', enabled ? 'Выключить звук' : 'Включить звук');
      sound.querySelector('img').dataset.icon = enabled ? 'sound' : 'mute';
      drawIcons(sound);
    },
  };
}
