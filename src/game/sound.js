const melodies = {
  start: [392, 523, 659],
  jump: [294, 466],
  burger: [523, 698],
  tulip: [587, 784, 880],
  heart: [523, 659, 784, 1047],
  bag: [392, 523, 659, 784],
  fall: [321, 220, 160],
  reunion: [392, 523, 659, 784, 659, 1047],
};

export function createSound() {
  let context;
  let enabled = false;

  function play(name) {
    if (!enabled || !context) return;
    const notes = melodies[name];
    if (!notes) return;
    notes.forEach((pitch, index) => {
      const start = context.currentTime + index * (name === 'reunion' ? 0.15 : 0.075);
      const end = start + 0.14;
      const oscillator = context.createOscillator();
      const volume = context.createGain();
      oscillator.type = 'triangle';
      oscillator.frequency.value = pitch;
      volume.gain.setValueAtTime(0, start);
      volume.gain.linearRampToValueAtTime(0.095, start + 0.012);
      volume.gain.exponentialRampToValueAtTime(0.001, end);
      oscillator.connect(volume).connect(context.destination);
      oscillator.start(start);
      oscillator.stop(end);
    });
  }

  return {
    play,
    async toggle() {
      if (enabled) {
        enabled = false;
        await context.suspend();
      } else if (window.AudioContext) {
        context ??= new AudioContext();
        await context.resume();
        enabled = true;
        play('start');
      }
      return enabled;
    },
  };
}
