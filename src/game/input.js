const keys = new Map([
  ['ArrowLeft', 'left'],
  ['KeyA', 'left'],
  ['ArrowRight', 'right'],
  ['KeyD', 'right'],
  ['ArrowUp', 'jump'],
  ['KeyW', 'jump'],
  ['Space', 'jump'],
  ['KeyF', 'attack'],
]);

export function createInput(root, isPlaying) {
  const pressed = new Map();
  let jump = false;
  let attack = false;

  function press(id, action) {
    pressed.set(id, action);
    if (action === 'jump') jump = true;
    if (action === 'attack') attack = true;
  }

  function clear() {
    pressed.clear();
    jump = false;
    attack = false;
    for (const button of root.querySelectorAll('[data-input]')) {
      button.classList.remove('is-held');
    }
  }

  window.addEventListener('keydown', (event) => {
    const action = keys.get(event.code);
    if (!action || !isPlaying() || event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.code === 'Space' && event.target instanceof HTMLButtonElement) return;
    event.preventDefault();
    if (!event.repeat) press(event.code, action);
  });
  window.addEventListener('keyup', ({ code }) => pressed.delete(code));
  window.addEventListener('blur', clear);

  for (const button of root.querySelectorAll('[data-input]')) {
    button.addEventListener('pointerdown', (event) => {
      if (!isPlaying() || event.button !== 0) return;
      event.preventDefault();
      button.setPointerCapture(event.pointerId);
      press(event.pointerId, button.dataset.input);
      button.classList.add('is-held');
    });
    for (const eventName of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      button.addEventListener(eventName, (event) => {
        pressed.delete(event.pointerId);
        if (![...pressed.values()].includes(button.dataset.input)) {
          button.classList.remove('is-held');
        }
      });
    }
  }

  return {
    clear,
    sample() {
      const actions = new Set(pressed.values());
      const direction = Number(actions.has('right')) - Number(actions.has('left'));
      const result = { direction, jump, attack: attack || actions.has('attack') };
      jump = false;
      attack = false;
      return result;
    },
  };
}
