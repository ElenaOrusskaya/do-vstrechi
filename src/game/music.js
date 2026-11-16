const BEAT = 60 / 76;
const BAR = BEAT * 4;
const SAMPLE_RATE = 24000;

const score = [
  {
    bass: 50,
    chord: [57, 62, 66, 69],
    melody: [
      [0.5, 74],
      [2, 73],
      [3, 69],
    ],
  },
  {
    bass: 45,
    chord: [57, 61, 64, 71],
    melody: [
      [0, 71],
      [2.5, 69],
    ],
  },
  {
    bass: 47,
    chord: [54, 59, 62, 69],
    melody: [
      [1, 66],
      [2, 69],
      [3, 73],
    ],
  },
  {
    bass: 43,
    chord: [55, 59, 62, 66],
    melody: [
      [0, 71],
      [1.5, 69],
      [3, 67],
    ],
  },
  {
    bass: 42,
    chord: [57, 62, 66, 69],
    melody: [
      [0.5, 69],
      [2, 74],
      [3, 76],
    ],
  },
  {
    bass: 52,
    chord: [56, 59, 64, 66],
    melody: [
      [0, 76],
      [1.5, 78],
      [3, 76],
    ],
  },
  {
    bass: 43,
    chord: [55, 62, 66, 69],
    melody: [
      [1, 74],
      [2.5, 71],
    ],
  },
  {
    bass: 45,
    chord: [57, 62, 64, 69],
    melody: [
      [0.5, 69],
      [2, 71],
      [3, 73],
    ],
  },
  {
    bass: 47,
    chord: [54, 59, 62, 69],
    melody: [
      [0.5, 74],
      [1.5, 78],
      [3, 76],
    ],
  },
  {
    bass: 43,
    chord: [55, 59, 62, 67],
    melody: [
      [0, 74],
      [2, 71],
      [3, 69],
    ],
  },
  {
    bass: 45,
    chord: [55, 57, 61, 64],
    melody: [
      [0.5, 73],
      [2, 71],
      [3, 69],
    ],
  },
  {
    bass: 50,
    chord: [57, 62, 64, 66],
    melody: [
      [0, 74],
      [2, 69],
    ],
  },
];

const picking = [
  [0, 0],
  [0.75, 1],
  [1.5, 2],
  [2.25, 3],
  [3, 1],
  [3.5, 2],
];
const frequency = (note) => 440 * 2 ** ((note - 69) / 12);

function tone(context, output, { note, at, length, level, attack, shape = 'sine' }) {
  const oscillator = context.createOscillator();
  const envelope = context.createGain();
  oscillator.type = shape;
  oscillator.frequency.value = frequency(note);
  envelope.gain.setValueAtTime(0, at);
  envelope.gain.linearRampToValueAtTime(level, at + attack);
  envelope.gain.exponentialRampToValueAtTime(0.0001, at + length);
  oscillator.connect(envelope).connect(output);
  oscillator.start(at);
  oscillator.stop(at + length);
}

function pluck(context, output, note, at, level) {
  tone(context, output, { note, at, length: 1.65, level, attack: 0.018, shape: 'triangle' });
  tone(context, output, {
    note: note + 12,
    at,
    length: 0.42,
    level: level * 0.23,
    attack: 0.012,
  });
}

export function renderMusic() {
  const duration = score.length * BAR;
  const context = new OfflineAudioContext(1, Math.ceil(duration * SAMPLE_RATE), SAMPLE_RATE);
  const instruments = context.createGain();
  const output = context.createGain();
  instruments.connect(output).connect(context.destination);

  const echo = context.createDelay(1);
  const wet = context.createGain();
  echo.delayTime.value = BEAT * 0.47;
  wet.gain.value = 0.17;
  instruments.connect(echo).connect(wet).connect(output);
  output.gain.setValueAtTime(1, duration - 0.38);
  output.gain.linearRampToValueAtTime(0, duration);

  score.forEach(({ bass, chord, melody }, bar) => {
    const at = bar * BAR;
    tone(context, instruments, { note: bass, at, length: 2.9, level: 0.077, attack: 0.13 });
    for (const note of chord.slice(0, 3)) {
      tone(context, instruments, { note, at, length: 3.06, level: 0.026, attack: 0.43 });
    }
    const last = bar === score.length - 1;
    for (const [beat, string] of last ? picking.slice(0, 4) : picking) {
      pluck(context, instruments, chord[string], at + beat * BEAT, 0.057);
    }
    for (const [beat, note] of melody) {
      pluck(context, instruments, note, at + beat * BEAT, 0.105);
    }
  });

  return context.startRendering();
}
