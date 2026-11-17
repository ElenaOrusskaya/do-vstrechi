export const WIDTH = 480;
export const HEIGHT = 216;
export const FLOOR = 188;
export const WORLD_END = 2832;
export const AIRPORT_MEETING = 2700;
export const MAX_ENERGY = 3;

export const ENCOUNTERS = [
  { x: 212, coffee: [393, 415] },
  { x: 1458, coffee: [1503, 1518] },
  { x: 2578, coffee: [2625, 2655] },
];

export const ZONES = [
  { name: 'Новый Белград', subtitle: 'Новый Белград', start: 0, checkpoint: 68, icon: 'home' },
  {
    name: 'По дороге',
    subtitle: 'Дорога в аэропорт',
    start: 948,
    checkpoint: 966,
    icon: 'road',
  },
  {
    name: 'Аэропорт',
    subtitle: 'Аэропорт Никола Тесла',
    start: 1984,
    checkpoint: 2000,
    icon: 'plane',
  },
];

export const NOTES = [
  {
    title: 'Как же я ждала этого дня',
    body: 'Вань, я так рада, что прилетела к тебе именно в этот день. Помню, как хотелось поскорее выйти из аэропорта, увидеть тебя и наконец обнять.',
  },
  {
    title: 'С тобой мне хорошо',
    body: 'Я люблю твой смех, люблю то, как ты бесишься и ценю, что мы можем беситься и сходить с ума вместе. Даже самые обычные дни рядом с тобой мне хочется запоминать.',
  },
  {
    title: 'Мой любимый человек',
    body: 'Я очень тебя люблю. И мне радостно от мысли, что однажды по каким-то магическим обстоятельствам мы нашли друг друга в этом огромном мире.',
  },
  {
    title: 'Быть рядом',
    body: 'Из всех мест в Белграде мое любимое - там, где мы вечером наконец-то садимся рядом. Каждый может залипать в свою игру, а потом кто-нибудь обязательно говорит: «Смотри, что сейчас было».',
  },
];

export const ITEMS = [
  { kind: 'burger', x: 162, y: 172 },
  { kind: 'burger', x: 205, y: 172 },
  { kind: 'burger', x: 294, y: 125 },
  { kind: 'heart', x: 370, y: 172, note: 0 },
  { kind: 'tulip', x: 520, y: 171 },
  { kind: 'burger', x: 570, y: 172 },
  { kind: 'burger', x: 685, y: 123 },
  { kind: 'burger', x: 793, y: 171 },
  { kind: 'heart', x: 909, y: 171, note: 1 },
  { kind: 'burger', x: 1050, y: 171 },
  { kind: 'burger', x: 1160, y: 129 },
  { kind: 'burger', x: 1291, y: 171 },
  { kind: 'tulip', x: 1435, y: 171 },
  { kind: 'burger', x: 1487, y: 171 },
  { kind: 'heart', x: 1619, y: 171, note: 2 },
  { kind: 'burger', x: 1740, y: 127 },
  { kind: 'burger', x: 1918, y: 171 },
  { kind: 'heart', x: 2058, y: 171, note: 3 },
  { kind: 'burger', x: 2188, y: 136 },
  { kind: 'tulip', x: 2341, y: 171 },
  { kind: 'burger', x: 2370, y: 171 },
  { kind: 'bag', x: 2485, y: 168 },
].map((item, id) => ({ ...item, id }));

export const TOTALS = Object.fromEntries(
  ['burger', 'tulip', 'heart', 'bag'].map((kind) => [
    kind,
    ITEMS.filter((item) => item.kind === kind).length,
  ]),
);

export const GAPS = [
  [436, 475],
  [844, 887],
  [1240, 1278],
  [1530, 1575],
  [1860, 1905],
];

const GROUND = [
  [0, GAPS[0][0]],
  ...GAPS.map(([, end], index) => [end, GAPS[index + 1]?.[0] ?? WORLD_END]),
].map(([x, end]) => ({ x, y: FLOOR, w: end - x, h: 56, kind: 'ground' }));

export const PLATFORMS = [
  { x: 252, y: 171, w: 23, h: 17, kind: 'crate' },
  { x: 279, y: 145, w: 51, h: 9, kind: 'brick' },
  { x: 630, y: 168, w: 26, h: 20, kind: 'crate' },
  { x: 663, y: 141, w: 55, h: 9, kind: 'brick' },
  { x: 1112, y: 171, w: 26, h: 17, kind: 'barrier' },
  { x: 1143, y: 148, w: 55, h: 8, kind: 'brick' },
  { x: 1354, y: 166, w: 32, h: 22, kind: 'barrier' },
  { x: 1691, y: 169, w: 23, h: 19, kind: 'crate' },
  { x: 1722, y: 146, w: 58, h: 9, kind: 'brick' },
  { x: 2169, y: 154, w: 45, h: 11, kind: 'luggage' },
  { x: 2225, y: 172, w: 22, h: 16, kind: 'luggage' },
  { x: 2413, y: 170, w: 28, h: 18, kind: 'luggage' },
];

export const SOLIDS = [...GROUND, ...PLATFORMS];

export function zoneAt(x) {
  return x >= ZONES[2].start ? 2 : x >= ZONES[1].start ? 1 : 0;
}
