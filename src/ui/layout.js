import { MAX_ENERGY, TOTALS, ZONES } from '../game/level.js';

const pixel = (name, className = '') =>
  `<img class="pixel-icon ${className}" data-icon="${name}" width="13" height="13" alt="" />`;

const stats = [
  ['burger', 'Плескавицы', '0'],
  ['tulip', 'Тюльпаны', `0 / ${TOTALS.tulip}`],
  ['heart', 'Записки', `0 / ${TOTALS.heart}`],
  ['bag', 'Пакет LEGO', '0 / 1'],
];

export function mount(root) {
  root.innerHTML = `
    <header class="site-header shell">
      <div class="identity">
        <div class="identity-icon">${pixel('heart')}</div>
        <div>
          <div class="identity-name">Ваня и Лена</div>
          <div class="eyebrow identity-detail">Белград · 17.11.2025</div>
        </div>
      </div>
      <button class="utility sound-button" type="button" data-sound aria-pressed="false" aria-label="Включить звук">
        ${pixel('mute')} <span>Звук</span>
      </button>
    </header>
    <main class="shell">
      <section class="game" aria-label="Пиксельная игра «До встречи!»">
        <div class="hud" aria-label="Энергия и собранные предметы">
          <div class="stat stat--energy" data-energy role="meter" aria-label="Энергия" aria-valuemin="0" aria-valuemax="${MAX_ENERGY}" aria-valuenow="${MAX_ENERGY}">
            <span class="eyebrow stat-label">Энергия</span>
            <div class="energy-cups" aria-hidden="true">${pixel('coffee').repeat(MAX_ENERGY)}</div>
          </div>
          ${stats
            .map(
              ([kind, label, value]) => `
            <div class="stat stat--${kind}">
              <span class="stat-icon">${pixel(kind)}</span>
              <div class="stat-text">
                <span class="eyebrow stat-label">${label}</span>
                <span class="stat-value" data-count="${kind}">${value}</span>
              </div>
            </div>
          `,
            )
            .join('')}
        </div>
        <div class="stage" data-mode="menu">
          <canvas class="scene" width="480" height="216" aria-label="Пиксельный пейзаж Белграда" role="img"></canvas>
          <div class="cover">
            <div class="location-label">${pixel('home')} Новый Белград</div>
            <h1><span class="sr-only">До встречи!</span><img class="title-art" width="47" height="20" alt="" /></h1>
            <p>Помоги Ване добраться до аэропорта<br class="desktop-break" /> и встретить Лену.</p>
            <button class="pixel-button" type="button" data-start><span aria-hidden="true" class="play-symbol"></span> Старт</button>
          </div>
          <div class="stage-top" hidden>
            <span class="stage-location" data-location></span>
            <button class="stage-pause" type="button" data-pause aria-label="Пауза">${pixel('pause')}</button>
          </div>
          <div class="stage-toast" data-toast hidden role="status"></div>
          <div class="scene-caption" data-caption hidden></div>
          <div class="overlay" hidden>
            <section class="card" role="dialog" aria-modal="true" aria-labelledby="card-title" aria-describedby="card-body">
              <div class="card-icon" data-card-icon></div>
              <p class="eyebrow card-kicker" data-card-kicker></p>
              <h2 id="card-title"></h2>
              <p id="card-body"></p>
              <button type="button" class="pixel-button" data-card-button></button>
              <button type="button" class="text-button" data-card-secondary hidden>В начало</button>
            </section>
          </div>
        </div>
        <div class="touch-controls" aria-label="Экранное управление" hidden>
          <div class="touch-direction">
            <button type="button" data-input="left" aria-label="Влево">←</button>
            <button type="button" data-input="right" aria-label="Вправо">→</button>
          </div>
          <div class="touch-actions">
            <button type="button" data-input="jump" aria-label="Прыжок">Прыжок</button>
            <button type="button" data-input="attack" aria-label="Удар трезубцем" disabled>Удар</button>
          </div>
        </div>
      </section>
      <div class="details">
        <section class="details-panel controls" aria-label="Управление">
          <h2 class="eyebrow">Управление</h2>
          <div class="control-desk">
            <span class="control"><kbd>←</kbd> <kbd>→</kbd> <span>Движение</span></span>
            <span class="control"><kbd>Пробел</kbd> <span>Прыжок</span></span>
            <span class="control"><kbd>F</kbd> <span>Удар</span></span>
          </div>
          <p class="control-touch">Найди трезубец, чтобы открыть «Удар»</p>
        </section>
        <section class="details-panel route" aria-label="Маршрут">
          <h2 class="eyebrow">Маршрут</h2>
          <ol>
            ${ZONES.map(
              (zone, index) => `
              <li class="route-step" data-zone="${index}">
                ${pixel(zone.icon)} <span>${zone.name}</span>
              </li>
            `,
            ).join('')}
          </ol>
        </section>
      </div>
    </main>
    <footer class="site-footer shell">${pixel('heart')} <span>С любовью, Лена</span></footer>
  `;
}

export function iconMarkup(name) {
  return pixel(name);
}
