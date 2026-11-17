const BEAT = 60 / 126;
const BAR = 3 * BEAT;
const SAMPLE_RATE = 24000;

const score = [
  { bass: 38, chord: [50, 53, 57, 62], riff: [0, 7, 12, 7, 3, 7], lead: [69, 68, 65] },
  { bass: 38, chord: [50, 53, 57, 61], riff: [0, 3, 7, 12, 7, 3], lead: [64, 65, 61] },
  { bass: 39, chord: [51, 55, 58, 62], riff: [0, 7, 12, 7, 4, 7], lead: [67, 70, 69] },
  { bass: 33, chord: [45, 52, 55, 61], riff: [0, 7, 10, 7, 4, 7], lead: [64, 61, 64] },
  { bass: 38, chord: [50, 53, 57, 65], riff: [0, 7, 12, 7, 3, 7], lead: [77, 74, 73] },
  { bass: 34, chord: [46, 53, 57, 62], riff: [0, 7, 12, 7, 4, 7], lead: [74, 69, 70] },
  { bass: 43, chord: [50, 55, 58, 65], riff: [0, 7, 12, 7, 3, 7], lead: [74, 70, 67] },
  { bass: 33, chord: [45, 52, 58, 61], riff: [0, 10, 7, 4, 7, 4], lead: [73, 70, 68] },
  { bass: 38, chord: [50, 53, 57, 62], riff: [0, 3, 7, 12, 7, 3], lead: [74, 77, 76] },
  { bass: 39, chord: [51, 55, 58, 62], riff: [0, 7, 12, 7, 4, 7], lead: [79, 77, 74] },
  { bass: 34, chord: [46, 50, 53, 69], riff: [0, 7, 12, 7, 4, 7], lead: [77, 74, 69] },
  { bass: 33, chord: [45, 52, 55, 61], riff: [0, 7, 10, 7, 4, 7], lead: [70, 68, 73] },
  { bass: 38, chord: [50, 53, 57, 62], riff: [0, 7, 12, 7, 3, 7], lead: [74, 69, 65] },
  { bass: 43, chord: [50, 55, 58, 62], riff: [0, 7, 12, 7, 3, 7], lead: [67, 70, 74] },
  { bass: 34, chord: [46, 51, 55, 58], riff: [0, 7, 12, 7, 5, 7], lead: [75, 74, 70] },
  { bass: 33, chord: [45, 52, 55, 61], riff: [0, 10, 7, 4, 7, 4], lead: [73, 70, 69] },
];

const frequency = (note) => 440 * 2 ** ((note - 69) / 12);

function wave(context, harmonics) {
  const imaginary = Float32Array.of(0, ...harmonics);
  return context.createPeriodicWave(new Float32Array(imaginary.length), imaginary);
}

function bow(context, output, timbre, { pitch, at, length, attack, level, detune = 0 }) {
  const oscillator = context.createOscillator();
  const envelope = context.createGain();
  oscillator.setPeriodicWave(timbre);
  oscillator.frequency.value = frequency(pitch);
  oscillator.detune.value = detune;
  envelope.gain.setValueAtTime(0, at);
  envelope.gain.linearRampToValueAtTime(level, at + attack);
  envelope.gain.exponentialRampToValueAtTime(level * 0.57, at + length * 0.72);
  envelope.gain.linearRampToValueAtTime(0, at + length);
  oscillator.connect(envelope).connect(output);
  oscillator.start(at);
  oscillator.stop(at + length);
}

function timpani(context, output, at, level) {
  const length = 0.48;
  const drum = context.createOscillator();
  const envelope = context.createGain();
  drum.type = 'triangle';
  drum.frequency.setValueAtTime(104, at);
  drum.frequency.exponentialRampToValueAtTime(49, at + 0.19);
  envelope.gain.setValueAtTime(0, at);
  envelope.gain.linearRampToValueAtTime(level, at + 0.012);
  envelope.gain.exponentialRampToValueAtTime(0.0002, at + length);
  drum.connect(envelope).connect(output);
  drum.start(at);
  drum.stop(at + length);
}

function hall(context, instruments, mix) {
  const echo = context.createConvolver();
  const impulse = context.createBuffer(2, Math.ceil(SAMPLE_RATE * 1.65), SAMPLE_RATE);
  const wet = context.createGain();
  let seed = 7231;
  for (let channel = 0; channel < impulse.numberOfChannels; channel++) {
    const samples = impulse.getChannelData(channel);
    for (let index = 0; index < samples.length; index++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const noise = seed / 2147483648 - 1;
      samples[index] = noise * Math.exp((-6 * index) / samples.length);
    }
  }

  echo.buffer = impulse;
  wet.gain.value = 0.26;
  instruments.connect(echo).connect(wet).connect(mix);
}

export async function renderBattleMusic() {
  const duration = score.length * BAR;
  const context = new OfflineAudioContext(2, Math.ceil(duration * SAMPLE_RATE), SAMPLE_RATE);
  const instruments = context.createGain();
  const choir = context.createGain();
  const formants = context.createBiquadFilter();
  const mix = context.createGain();
  const strings = wave(context, [1, 0.7, 0.42, 0.27, 0.17, 0.11, 0.085, 0.054]);
  const vowel = wave(context, [0.65, 0.22, 0.63, 0.42, 0.39, 0.19, 0.07, 0.08]);
  formants.type = 'peaking';
  formants.frequency.value = 710;
  formants.Q.value = 1.3;
  formants.gain.value = 4;
  choir.connect(formants).connect(instruments);
  instruments.connect(mix).connect(context.destination);
  hall(context, instruments, mix);
  mix.gain.setValueAtTime(1, duration - 0.08);
  mix.gain.linearRampToValueAtTime(0, duration);

  score.forEach(({ bass, chord, riff, lead }, measure) => {
    const at = measure * BAR;
    timpani(context, instruments, at, measure % 4 === 0 ? 0.32 : 0.23);
    timpani(context, instruments, at + BEAT * 1.75, 0.13);
    bow(context, instruments, strings, {
      pitch: bass - 12,
      at,
      length: BAR * 0.97,
      attack: 0.035,
      level: 0.09,
    });

    riff.forEach((offset, step) => {
      bow(context, instruments, strings, {
        pitch: bass + offset,
        at: at + step * BEAT * 0.5,
        length: 0.24,
        attack: 0.018,
        level: step % 3 === 0 ? 0.16 : 0.105,
      });
    });

    chord.forEach((pitch, part) => {
      const choirStart = at + 0.03 + part * 0.012;
      for (const detune of [-8, 9]) {
        bow(context, choir, vowel, {
          pitch,
          at: choirStart,
          length: BAR * 0.95,
          attack: measure === 0 ? 0.12 : 0.19,
          level: part === chord.length - 1 ? 0.033 : 0.044,
          detune,
        });
      }
    });

    lead.forEach((pitch, beat) => {
      bow(context, instruments, strings, {
        pitch,
        at: at + beat * BEAT + 0.025,
        length: BEAT * 0.91,
        attack: 0.065,
        level: measure >= 4 && measure < 12 ? 0.089 : 0.056,
        detune: 5,
      });
    });
  });

  const buffer = await context.startRendering();
  const channels = Array.from({ length: buffer.numberOfChannels }, (_, index) =>
    buffer.getChannelData(index),
  );
  let peak = 0;
  for (const samples of channels) {
    for (const sample of samples) peak = Math.max(peak, Math.abs(sample));
  }
  if (peak > 0) {
    const scale = 0.78 / peak;
    for (const samples of channels) {
      for (let index = 0; index < samples.length; index++) samples[index] *= scale;
    }
  }
  return buffer;
}
