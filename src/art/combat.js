import { rect } from './pixels.js';

const tridentPixels = [
  '......a......',
  '.....aRa.....',
  '..a..RRR..a..',
  '.aRa..R..aRa.',
  'aRRRa.R.aRRRa',
  '..R...R...R..',
  '..R...R...R..',
  '..R...R...R..',
  '..aR..R..Ra..',
  '...aR.R.Ra...',
  '....aRRRa....',
  '....RaRaR....',
  '....RRRRR....',
  '.....RaR.....',
  '.....aRa.....',
  '......s......',
  '......s......',
  '......s......',
  '......s......',
  '......s......',
  '......s......',
  '......s......',
  '......s......',
  '......s......',
  '......s......',
  '......s......',
];

const weaponColors = { a: '#741d4a', R: '#ff5247', s: '#292031' };

export function paintTrident(ctx, x, y, facing = 0) {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  if (facing) ctx.rotate((facing * Math.PI) / 2);
  tridentPixels.forEach((row, dy) => {
    for (let dx = 0; dx < row.length; dx++) {
      const color = weaponColors[row[dx]];
      if (color) rect(ctx, color, dx - 6, dy, 1, 1);
    }
  });
  ctx.restore();
}

export function paintEnemy(ctx, enemy, camera, frame) {
  const { y, w, facing } = enemy;
  const x = Math.round(enemy.x - camera);
  const charged = enemy.nextShot !== null && enemy.nextShot - frame <= 16;
  const fired = frame - enemy.lastShot < 30;

  rect(ctx, '#8d6b80', x + 2, y + 39, 19, 2);
  ctx.save();
  ctx.translate(x + (facing < 0 ? w : 0), y);
  ctx.scale(facing, 1);
  // Backpack and its straps.
  rect(ctx, '#352b43', 0, 15, 8, 18);
  rect(ctx, '#5a4965', 1, 16, 6, 14);
  rect(ctx, '#86738e', 2, 18, 1, 9);
  rect(ctx, '#423350', 1, 24, 6, 2);
  rect(ctx, '#ac8a91', 4, 24, 2, 1);

  // Shoes, trousers, hoodie and the folded hood behind the collar.
  rect(ctx, '#2f2940', 6, 29, 11, 9);
  rect(ctx, '#4b4863', 7, 31, 3, 6);
  rect(ctx, '#4b4863', 13, 31, 3, 6);
  rect(ctx, '#292437', 5, 37, 7, 3);
  rect(ctx, '#292437', 12, 37, 8, 3);
  rect(ctx, '#a49ba7', 5, 39, 7, 1);
  rect(ctx, '#a49ba7', 12, 39, 8, 1);
  rect(ctx, '#3d324c', 5, 15, 12, 15);
  rect(ctx, '#71617d', 6, 17, 10, 12);
  rect(ctx, '#8e7997', 5, 15, 5, 7);
  rect(ctx, '#514361', 6, 17, 3, 4);
  rect(ctx, '#554568', 7, 20, 2, 9);
  rect(ctx, '#b19eb8', 12, 18, 1, 5);
  rect(ctx, '#b19eb8', 15, 18, 1, 4);
  rect(ctx, '#58486b', 11, 25, 5, 3);
  rect(ctx, '#493b58', 16, 18, 4, 12);
  rect(ctx, '#dca08e', 17, 28, 3, 3);

  // Open dark-gray notebook, with the keyboard projecting forward.
  rect(ctx, '#292636', 3, 0, 17, 15);
  rect(ctx, '#5a5867', 4, 1, 15, 13);
  rect(ctx, charged ? '#9a5c86' : '#27283d', 6, 3, 12, 9);
  rect(ctx, charged ? '#ffbade' : '#668297', 7, 4, 10, 1);
  rect(ctx, charged ? '#ff90ba' : '#aac2b6', 8, 7, 5, 1);
  rect(ctx, '#7d93ab', 8, 9, 7, 1);
  rect(ctx, '#9894a0', 5, 13, 17, 2);
  rect(ctx, '#42404e', 4, 15, 18, 2);
  rect(ctx, '#292636', 7, 17, 13, 1);
  ctx.restore();

  if (charged || fired) {
    const color = fired ? '#fbe4e8' : '#ffdf83';
    rect(ctx, '#614264', x - 5, y - 18, 33, 14);
    rect(ctx, color, x - 4, y - 17, 31, 12);
    rect(ctx, '#614264', x + 9, y - 5, 3, 3);
    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = 'bold 7px monospace';
    ctx.fillStyle = '#613b64';
    ctx.fillText(fired ? 'Хумус!' : '…', x + 11, y - 8);
    ctx.restore();
  }
}

export function paintShot(ctx, shot, camera) {
  const x = shot.x - camera;
  const { y, vx, reflected } = shot;
  const edge = reflected ? '#a96c52' : '#60345f';
  const core = reflected ? '#ffd973' : '#ea8ed1';
  const after = Math.sign(vx);
  rect(ctx, edge, x - 7 * after - 1, y - 1, 4, 2);
  rect(ctx, edge, x - 5, y - 3, 10, 6);
  rect(ctx, edge, x - 3, y - 5, 6, 10);
  rect(ctx, core, x - 4, y - 2, 8, 4);
  rect(ctx, core, x - 2, y - 4, 4, 8);
  rect(ctx, '#fff1de', x - 2, y - 2, 2, 2);
}
