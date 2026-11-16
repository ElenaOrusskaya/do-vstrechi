import { FLOOR, GAPS, HEIGHT, WIDTH, WORLD_END, ZONES } from '../game/level.js';
import { icon, rect } from './pixels.js';

const BUILDINGS = [
  [3, 126, 38, 62],
  [43, 105, 42, 83],
  [85, 126, 50, 62],
  [140, 108, 28, 80],
  [163, 128, 66, 60],
  [225, 107, 45, 81],
  [278, 89, 31, 99],
  [321, 96, 29, 92],
  [358, 133, 42, 55],
  [407, 118, 39, 70],
  [453, 131, 30, 57],
];

function cloud(ctx, x, y, s, color) {
  rect(ctx, color, x, y + 7 * s, 46 * s, 5 * s);
  rect(ctx, color, x + 7 * s, y + 4 * s, 28 * s, 8 * s);
  rect(ctx, color, x + 13 * s, y, 11 * s, 9 * s);
  rect(ctx, color, x + 23 * s, y + 2 * s, 8 * s, 6 * s);
  rect(ctx, color, x + 39 * s, y + 9 * s, 15 * s, 2 * s);
}

function disc(ctx, cx, cy, radius, color) {
  for (let y = -radius; y <= radius; y += 2) {
    const half = Math.round(Math.sqrt(radius ** 2 - y ** 2));
    rect(ctx, color, cx - half, cy + y, half * 2, 2);
  }
}

function sky(ctx, camera, airport, cover) {
  const gradient = ctx.createLinearGradient(0, 0, 0, 180);
  gradient.addColorStop(0, airport ? '#a49bbf' : '#aa87b4');
  gradient.addColorStop(0.48, airport ? '#e5adb6' : '#dea0ae');
  gradient.addColorStop(1, '#fbd0a5');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  const drift = cover ? 0 : (camera * 0.11) % 180;
  disc(ctx, 387 - drift * 0.25, 76, 38, '#f8c4a6');
  for (let i = 0; i < 19; i++) {
    const x = (i * 83 + 21 + WIDTH - drift) % WIDTH;
    const y = 12 + ((i * 23) % 54);
    rect(ctx, i % 3 ? '#e3a9c2' : '#f6c9c2', x, y, i % 3 ? 1 : 4, 1);
  }
  for (let i = 0; i < 5; i++) {
    const x = ((i * 137 + 13 - drift + 600) % 600) - 60;
    cloud(ctx, x, [54, 24, 65, 38, 100][i], i % 2 ? 2 : 1, i % 2 ? '#f2b0b5' : '#eab0bf');
    rect(ctx, '#f8c7bc', x + 20, [54, 24, 65, 38, 100][i] + (i % 2 ? 24 : 12), 42, 2);
  }
  cloud(ctx, 391 - drift / 3, 56, 1, '#ffd4b8');
  rect(ctx, '#f9c4b5', 377 - drift / 3, 87, 54, 2);
  rect(ctx, '#f9c4b5', 384 - drift / 3, 93, 39, 2);
  rect(ctx, '#f9c4b5', 397 - drift / 3, 99, 30, 2);
}

function distantCity(ctx, offset) {
  for (let i = -1; i < 3; i++) {
    for (let j = 0; j < 18; j++) {
      const x = i * 490 + j * 27 - offset;
      const h = 13 + ((j * 13) % 34);
      const color = j % 2 ? '#c58e9e' : '#d39aa6';
      rect(ctx, color, x, 176 - h, 23 + (j % 3) * 5, h + 13);
      rect(ctx, '#dda5ad', x + 3, 181 - h, 14, 1);
      if (j % 3 === 0) {
        rect(ctx, color, x + 8, 171 - h, 9, 5);
        rect(ctx, color, x + 13, 164 - h, 1, 8);
      }
    }
  }
}

function block(ctx, x, y, w, h, index) {
  const facade = ['#a98593', '#ad8b96', '#b9929a'][index % 3];
  const edge = '#896e83';
  rect(ctx, '#be9ba5', x, y - 4, w - 1, 4);
  rect(ctx, facade, x, y, w, h);
  rect(ctx, edge, x + w - 8, y, 8, h);
  rect(ctx, '#d1a6a4', x, y + 1, w - 8, 2);
  for (let floor = y + 7, row = 0; floor < y + h - 9; floor += 9, row++) {
    for (let window = x + 4, column = 0; window < x + w - 10; window += 9, column++) {
      const lit = (row * 7 + column * 5 + index) % 13 < 2;
      rect(ctx, lit ? '#f0ba92' : '#7e647d', window, floor, 5, 4);
      rect(ctx, lit ? '#ffd4a2' : '#96768a', window, floor, 1, 4);
    }
    rect(ctx, '#9e7989', x, floor + 6, w - 8, 1);
  }
  rect(ctx, '#b9929a', x + 1, y + h - 7, w - 9, 2);
  rect(ctx, '#80687e', x + 7, y + h - 5, 10, 5);
}

function city(ctx, offset) {
  distantCity(ctx, offset % 490);
  for (let repeat = -1; repeat < 3; repeat++) {
    const origin = repeat * 488 - (offset % 488);
    BUILDINGS.forEach(([x, y, w, h], index) => block(ctx, origin + x, y, w, h, index));
    const bridgeX = origin + 302;
    rect(ctx, '#8c7186', bridgeX, 103, 24, 9);
    rect(ctx, '#b694a1', bridgeX, 101, 24, 3);
    rect(ctx, '#6e596f', bridgeX + 7, 106, 11, 2);
    const roofX = origin + 323;
    rect(ctx, '#9f7f94', roofX, 87, 24, 6);
    rect(ctx, '#be9ba5', roofX + 4, 83, 16, 4);
    rect(ctx, '#96758b', roofX + 12, 76, 1, 7);
  }
}

export function plane(ctx, x, y, scale = 1) {
  const parts = [
    ['#f9d4c9', 1, 6, 29, 3],
    ['#fff0db', 1, 5, 28, 2],
    ['#fff0db', 27, 6, 6, 2],
    ['#f9d4c9', 0, 1, 3, 5],
    ['#fff0db', 3, 3, 3, 3],
    ['#d597a7', 12, 8, 10, 2],
    ['#f9d4c9', 13, 10, 7, 2],
    ['#f9d4c9', 12, 3, 8, 2],
    ['#fff0db', 13, 1, 4, 2],
    ['#b388a5', 24, 6, 3, 1],
    ['#b388a5', 7, 6, 1, 1],
    ['#b388a5', 10, 6, 1, 1],
  ];
  for (const [color, dx, dy, w, h] of parts) {
    rect(ctx, color, x + dx * scale, y + dy * scale, w * scale, h * scale);
  }
}

function airportTerminal(ctx, offset) {
  distantCity(ctx, offset % 490);
  for (let i = -1; i < 3; i++) {
    const x = i * 375 - (offset % 375);
    rect(ctx, '#b99bab', x + 5, 117, 337, 69);
    rect(ctx, '#a57f96', x + 8, 130, 333, 54);
    rect(ctx, '#ece0ca', x, 115, 347, 6);
    rect(ctx, '#fae5cd', x + 21, 110, 306, 5);
    for (let j = 14; j < 335; j += 26) {
      rect(ctx, '#806a88', x + j, 132, 22, 36);
      rect(ctx, '#9a7998', x + j, 132, 20, 16);
      rect(ctx, '#b58cab', x + j + 2, 134, 16, 2);
      rect(ctx, '#7a6688', x + j + 10, 133, 2, 35);
      rect(ctx, '#c6a6a9', x + j, 150, 22, 2);
    }
    rect(ctx, '#9b798f', x, 171, 344, 4);
    rect(ctx, '#ddaea7', x, 175, 343, 4);
    rect(ctx, '#634d6d', x + 90, 101, 161, 14);
    ctx.fillStyle = '#ffe8bb';
    ctx.font = 'bold 8px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('AERODROM NIKOLA TESLA', Math.round(x + 170), 111);
    ctx.textAlign = 'start';
  }
  plane(ctx, 346 - ((offset + 40) % 141), 51);
}

function roadHills(ctx, offset) {
  distantCity(ctx, offset % 490);
  for (let i = -2; i < 13; i++) {
    const x = i * 48 - (offset % 48);
    const h = 20 + (((i + 2) * 7) % 23);
    rect(ctx, '#aa8295', x, 182 - h, 60, h + 5);
    rect(ctx, '#aa8295', x + 10, 174 - h, 31, 9);
    rect(ctx, '#a3798d', x + 4, 174 - h / 2, 54, h / 2 + 11);
  }
  rect(ctx, '#d5a0a0', 0, 175, WIDTH, 4);
  rect(ctx, '#896d84', 0, 180, WIDTH, 9);
  for (let x = -(offset % 26); x < WIDTH; x += 26) {
    rect(ctx, '#9a7b8a', x, 177, 3, 11);
  }
}

function tree(ctx, x, y, variant) {
  rect(ctx, '#715c72', x + 8, y - 16, 3, 17);
  const light = variant ? '#a27186' : '#926c82';
  rect(ctx, light, x + 4, y - 29, 10, 18);
  rect(ctx, light, x + 1, y - 24, 16, 11);
  rect(ctx, '#825e77', x + 6, y - 21, 13, 9);
  rect(ctx, '#aa7890', x + 5, y - 27, 8, 3);
  rect(ctx, '#996c83', x, y - 18, 8, 3);
}

export function lamp(ctx, x, y) {
  rect(ctx, '#6b566f', x, y - 53, 2, 53);
  rect(ctx, '#97758b', x + 2, y - 50, 1, 50);
  rect(ctx, '#6b566f', x, y - 54, 12, 2);
  rect(ctx, '#705871', x + 8, y - 53, 7, 3);
  rect(ctx, '#ffe5a3', x + 9, y - 50, 5, 2);
  rect(ctx, '#6b566f', x - 2, y - 3, 6, 3);
}

export function pavement(ctx, camera, cover = false) {
  const ground = cover
    ? [[0, WIDTH]]
    : [[0, GAPS[0][0]], ...GAPS.map(([, end], i) => [end, GAPS[i + 1]?.[0] ?? WORLD_END])];
  for (const [start, end] of ground) {
    const x = Math.max(start - camera, 0);
    const width = Math.min(end - camera, WIDTH) - x;
    if (width < 1) continue;
    rect(ctx, '#e0b0a4', x, FLOOR, width, 3);
    rect(ctx, '#ac7f87', x, FLOOR + 3, width, 4);
    rect(ctx, '#795d77', x, FLOOR + 7, width, 21);
    rect(ctx, '#684f6c', x, FLOOR + 22, width, 6);
    for (
      let tile = Math.max(start + 2, Math.floor(camera / 24) * 24);
      tile < end - 3 && tile < camera + WIDTH;
      tile += 24
    ) {
      rect(ctx, '#8f6f83', tile - camera, FLOOR + 10, 1, 4);
      rect(ctx, '#886b80', tile - camera + 3, FLOOR + 17, Math.min(9, end - tile - 3), 1);
      if (tile % 3 === 0) rect(ctx, '#a07e8c', tile - camera + 1, FLOOR + 15, 3, 1);
    }
  }
  if (!cover) {
    for (const [start, end] of GAPS) {
      if (start > camera + WIDTH || end < camera) continue;
      rect(ctx, '#8f6b81', start - camera - 2, FLOOR, 2, 28);
      rect(ctx, '#c79597', end - camera, FLOOR, 2, 28);
      rect(ctx, '#84637c', start - camera + 2, 209, end - start - 4, 1);
      rect(ctx, '#d49b9f', start - camera + 9, 205, 9, 1);
    }
  }
}

export function background(ctx, camera, zone, cover = false) {
  sky(ctx, camera, zone === 2, cover);
  const offset = camera * 0.42;
  if (zone === 2) airportTerminal(ctx, offset);
  else if (zone === 1) roadHills(ctx, offset);
  else city(ctx, offset);

  if (cover && zone === 0) {
    tree(ctx, 239, FLOOR, true);
    tree(ctx, 447, FLOOR, false);
    tree(ctx, 465, FLOOR, true);
    lamp(ctx, 407, FLOOR);
    rect(ctx, '#674d6e', 274, 160, 2, 28);
    rect(ctx, '#674d6e', 270, 150, 21, 11);
    rect(ctx, '#967389', 271, 151, 19, 8);
    ctx.fillStyle = '#fff0c9';
    ctx.font = '5px monospace';
    ctx.fillText('NBG', 276, 157);
    plane(ctx, 410, 32);
    icon(ctx, 'heart', 351, 86, 2);
    icon(ctx, 'heart', 373, 71);
    rect(ctx, '#ffd5c7', 341, 103, 3, 1);
    rect(ctx, '#ffd5c7', 342, 102, 1, 3);
  } else if (!cover) {
    for (let x = Math.floor(camera / 103) * 103; x < camera + WIDTH; x += 103) {
      if (!GAPS.some(([left, right]) => x >= left - 15 && x <= right)) {
        if (x % 2 === 0) lamp(ctx, x - camera, FLOOR);
        else tree(ctx, x - camera, FLOOR, x % 3 === 0);
      }
    }
  }
  pavement(ctx, camera, cover);
}

export function frontDoor(ctx, camera) {
  const x = 48 - camera;
  rect(ctx, '#a67f8e', x - 12, 146, 41, 42);
  rect(ctx, '#725b74', x - 9, 153, 34, 35);
  rect(ctx, '#c59699', x - 13, 145, 43, 4);
  rect(ctx, '#c6a0a5', x - 8, 151, 2, 37);
  rect(ctx, '#583f62', x, 154, 16, 34);
  rect(ctx, '#e4ad88', x + 2, 156, 12, 13);
  rect(ctx, '#977183', x + 2, 171, 12, 15);
  rect(ctx, '#f3c28e', x + 11, 174, 2, 2);
  rect(ctx, '#986e80', x - 8, 186, 34, 2);
}

export function sign(ctx, x, y, label, wide = 37) {
  rect(ctx, '#70546f', x + wide / 2 - 1, y + 10, 2, FLOOR - y - 10);
  rect(ctx, '#624a6b', x, y, wide, 12);
  rect(ctx, '#a97b8c', x + 1, y + 1, wide - 2, 1);
  ctx.fillStyle = '#ffe4b6';
  ctx.textAlign = 'center';
  ctx.font = 'bold 7px monospace';
  ctx.fillText(label, Math.round(x + wide / 2), y + 9);
  ctx.textAlign = 'start';
}

export function landmarks(ctx, camera) {
  sign(ctx, 104 - camera, 159, 'BLOK', 29);
  sign(ctx, ZONES[1].start + 30 - camera, 155, 'AERODROM →', 49);
  sign(ctx, ZONES[2].start + 42 - camera, 153, 'DOLASCI →', 49);
  sign(ctx, 2621 - camera, 153, 'DOLASCI', 43);
}
