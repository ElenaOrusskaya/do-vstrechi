import { renderMusic } from './music.js';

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
  let master;
  let music;
  let loadingMusic;
  let wanted = true;
  let mode = 'menu';

  const enabled = () => wanted && context?.state === 'running';
  const musicLevel = () => (mode === 'paused' ? 0.18 : mode === 'note' ? 0.26 : 0.43);

  function syncVolume() {
    if (!master) return;
    master.gain.setTargetAtTime(wanted && !document.hidden ? 1 : 0, context.currentTime, 0.04);
  }

  async function startTrack() {
    const buffer = await renderMusic();
    const track = context.createBufferSource();
    music = context.createGain();
    music.gain.value = musicLevel();
    track.buffer = buffer;
    track.loop = true;
    track.connect(music).connect(master);
    track.start();
  }

  async function start() {
    if (!wanted || !window.AudioContext) return false;
    if (!context) {
      context = new AudioContext();
      master = context.createGain();
      master.gain.value = 0;
      master.connect(context.destination);
    }
    if (context.state !== 'running') await context.resume();
    syncVolume();
    if (enabled()) {
      loadingMusic ??= startTrack().catch(() => {
        // The effects still work if offline rendering is unavailable.
      });
    }
    return enabled();
  }

  function play(name) {
    if (!enabled() || document.hidden) return;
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
      oscillator.connect(volume).connect(master);
      oscillator.start(start);
      oscillator.stop(end);
    });
  }

  return {
    play,
    start,
    syncVolume,
    async toggle() {
      wanted = !enabled();
      if (wanted) return start();
      syncVolume();
      return false;
    },
    setMode(next) {
      mode = next;
      music?.gain.setTargetAtTime(musicLevel(), context.currentTime, 0.15);
    },
  };
}
