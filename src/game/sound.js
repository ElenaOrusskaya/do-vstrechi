import { renderBattleMusic } from './battle-music.js';
import { renderMusic } from './music.js';
import humusUrl from './humus.wav?inline';

const melodies = {
  start: [392, 523, 659],
  jump: [294, 466],
  burger: [523, 698],
  tulip: [587, 784, 880],
  heart: [523, 659, 784, 1047],
  bag: [392, 523, 659, 784],
  fall: [321, 220, 160],
  weapon: [349, 523, 783],
  attack: [168, 260],
  reflect: [698, 1047],
  defeat: [440, 660, 880],
  'combat-hit': [219, 138],
  coffee: [440, 587, 784],
  exhausted: [370, 294, 220],
  reunion: [392, 523, 659, 784, 659, 1047],
};

export function createSound() {
  let context;
  let master;
  let musicBus;
  let ambientTrack;
  let battleTrack;
  let battleBuffer;
  let loadingMusic;
  let loadingBattle;
  let loadingVoice;
  let notification;
  let wanted = true;
  let mode = 'menu';
  let inCombat = false;

  const enabled = () => wanted && context?.state === 'running';
  const musicLevel = () =>
    mode === 'paused' || mode === 'exhausted' ? 0.18 : mode === 'note' ? 0.26 : 0.43;

  function syncVolume() {
    if (!master) return;
    master.gain.setTargetAtTime(wanted && !document.hidden ? 1 : 0, context.currentTime, 0.04);
  }

  function loop(buffer) {
    const source = context.createBufferSource();
    const volume = context.createGain();
    volume.gain.value = 0;
    source.buffer = buffer;
    source.loop = true;
    source.connect(volume).connect(musicBus);
    source.start();
    return { source, volume };
  }

  function syncMusic() {
    if (!context) return;
    const battleMode = mode === 'playing' || mode === 'paused' || mode === 'note';
    const playingBattle = inCombat && battleMode && battleBuffer;
    const now = context.currentTime;
    const level = musicLevel();
    ambientTrack?.volume.gain.setTargetAtTime(playingBattle ? 0 : level, now, 0.17);

    if (playingBattle) {
      battleTrack ??= loop(battleBuffer);
      battleTrack.volume.gain.setTargetAtTime(level * 0.54, now, 0.12);
    } else if (battleTrack) {
      battleTrack.volume.gain.setTargetAtTime(0, now, 0.14);
      battleTrack.source.stop(now + 0.8);
      battleTrack = null;
    }
  }

  async function start() {
    if (!wanted || !window.AudioContext) return false;
    if (!context) {
      context = new AudioContext();
      master = context.createGain();
      master.gain.value = 0;
      master.connect(context.destination);
      musicBus = context.createGain();
      musicBus.connect(master);
    }
    if (context.state !== 'running') await context.resume();
    syncVolume();
    if (enabled()) {
      loadingBattle ??= renderBattleMusic()
        .then((buffer) => {
          battleBuffer = buffer;
          syncMusic();
        })
        .catch(() => {
          // Ambient music can continue if the battle track cannot be rendered.
        });
      loadingMusic ??= Promise.resolve()
        .then(renderMusic)
        .then((buffer) => {
          ambientTrack = loop(buffer);
          syncMusic();
        })
        .catch(() => {
          // The effects still work if offline rendering is unavailable.
        });
      loadingVoice ??= fetch(humusUrl)
        .then((response) => response.arrayBuffer())
        .then((bytes) => context.decodeAudioData(bytes))
        .then((buffer) => {
          notification = buffer;
        })
        .catch(() => {
          // The on-screen speech bubble is available without audio.
        });
    }
    return enabled();
  }

  function play(name) {
    if (!enabled() || document.hidden) return;
    if (name === 'shot') {
      if (notification) {
        const voice = context.createBufferSource();
        const now = context.currentTime;
        musicBus.gain.cancelScheduledValues(now);
        musicBus.gain.setTargetAtTime(0.24, now, 0.035);
        musicBus.gain.setTargetAtTime(1, now + notification.duration, 0.17);
        voice.buffer = notification;
        voice.connect(master);
        voice.start();
      }
      return;
    }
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
      syncMusic();
    },
    setCombat(active) {
      if (inCombat === active) return;
      inCombat = active;
      syncMusic();
    },
  };
}
