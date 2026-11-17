const icons = {
  heart: [
    '.rr...rr.',
    'rppp.rppr',
    'rpprppppr',
    'rpppppppr',
    '.rpppppr.',
    '..rpppr..',
    '...rpr...',
    '....r....',
  ],
  burger: [
    '..ooooo..',
    '.oyyybyo.',
    'oybyyyyyo',
    'ogggggggo',
    '.bbbbbbb.',
    'orrrrrrro',
    'oyyyyyyyo',
    '.ooooooo.',
  ],
  tulip: [
    '.y.y.y.',
    '.byyyb.',
    '.byyyb.',
    '..byb..',
    '...g...',
    '.g.g.g.',
    '..ggg..',
    '...g...',
    '...g...',
  ],
  bag: [
    '...ooo...',
    '..o...o..',
    '.oyyyyyo.',
    '.oyrrryo.',
    '.oyrwrbo.',
    '.oyrrrbo.',
    '.oyyyybo.',
    '.obbbbbo.',
    '.ooooooo.',
  ],
  coffee: [
    '.....oo..',
    '.....o...',
    '.ooooooo.',
    'owwwwwwwo',
    '.ooooboo.',
    '.oybbboo.',
    '.oyyyybo.',
    '.oyyybo..',
    '..oyybo..',
    '..ooooo..',
  ],
  home: [
    '....m....',
    '...mmm...',
    '..mpppm..',
    '.mpppppm.',
    'mpppppppm',
    '.mpppppm.',
    '.mpmmpm.',
    '.mpmmpm.',
    '.mmmmmmm.',
  ],
  road: [
    '...mm....',
    '..mppmm..',
    '.mppwppm.',
    'mppwpppm.',
    '.mmwwwpm.',
    '..mppwpm.',
    '..mpwppm.',
    '..mmmmmm.',
  ],
  plane: [
    '.....m...',
    '.....mm..',
    'mm...mpm.',
    '.mmmmpmmm',
    '.mppppppm',
    '..mmmpmm.',
    '...mpm...',
    '..m.m....',
  ],
  sound: [
    '....m....',
    '...mm.m..',
    '.mmmm..m.',
    '.mppm.m.m',
    '.mppm.m.m',
    '.mmmm..m.',
    '...mm.m..',
    '....m....',
  ],
  mute: [
    '....m....',
    '...mm....',
    '.mmmm.m.m',
    '.mppm..m.',
    '.mppm..m.',
    '.mmmm.m.m',
    '...mm....',
    '....m....',
  ],
  pause: ['.........', '..mm.mm..', '..mm.mm..', '..mm.mm..', '..mm.mm..', '..mm.mm..'],
};

const colors = {
  r: '#ab3763',
  p: '#f77e9d',
  o: '#80503c',
  y: '#ffe474',
  b: '#de982f',
  g: '#6a9256',
  m: '#55416d',
  w: '#fff5d6',
};

const vanya = [
  '.....kkkkk.....',
  '...kkkkkkkk....',
  '...kKKKKkkk....',
  '..kKKKKkksss...',
  '..kKKKksssss...',
  '..kkKkssskss...',
  '..kkkksSSsss...',
  '...kkksssSSss..',
  '....kk.Ssss....',
  '....k..SSs.....',
  '....ccccc......',
  '...cCCCcCCC....',
  '..cCCCccCCCC...',
  '..cCCCcCCCCC...',
  '..cCCCcCCCCC...',
  '..cCCCcCCCCCs..',
  '..cCCCcCCCCcs..',
  '..cCCCcCCCCs...',
  '..cCCCcCCCC....',
  '..cCCCcCCCC....',
  '..cCCCcCCCC....',
  '..cCCccCCCc....',
  '..ccccccccc....',
  '...dd..ddd.....',
  '...dd..ddd.....',
  '...dd..ddd.....',
  '...dd..ddd.....',
  '...nn..nnn.....',
  '..nNnn.nNnn....',
  '..www..wwww....',
];

const lena = [
  '.....hhhh......',
  '...hhhhhhhh....',
  '..hhhHHHhhhh...',
  '..hhHHHhhhhh...',
  '..hhhhsSSshh...',
  '..hhhhSSkShh...',
  '..hhhsSSSShh...',
  '..hhhhsSSShhh..',
  '..hhhhhsshHhh..',
  '..hhhhhsshHhh..',
  '..hhhiIIihhHh..',
  '..hhhIIIIihhh..',
  '..hhhiIIIihhh..',
  '..hhiIIIIiihh..',
  '...iiIIIIii....',
  '...i.IIIi.i....',
  '..ss.iii..ss...',
  '.....jjj.......',
  '....jJJjj......',
  '....jJJJjj.....',
  '....jJJJjj.....',
  '....jJJJjj.....',
  '....jJJJjj.....',
  '....jJjJjj.....',
  '....jJjJjj.....',
  '....jJ.jjj.....',
  '....jJ.jjj.....',
  '....jj.jjj.....',
  '...wnn.wnnn....',
  '...www.wwww....',
];

const characterColors = {
  k: '#221d2b',
  K: '#38313b',
  s: '#d99378',
  S: '#f6c4a6',
  c: '#211e2d',
  C: '#393644',
  d: '#303541',
  n: '#7f838f',
  N: '#bbbfc3',
  w: '#ddd7d3',
  h: '#543038',
  H: '#805044',
  i: '#a35065',
  I: '#c7798c',
  j: '#2b3957',
  J: '#40547d',
};

export const rect = (ctx, color, x, y, w, h) => {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
};

function bitmap(ctx, rows, palette, x, y, zoom) {
  rows.forEach((row, dy) => {
    for (let dx = 0; dx < row.length; dx++) {
      const color = palette[row[dx]];
      if (color) rect(ctx, color, x + dx * zoom, y + dy * zoom, zoom, zoom);
    }
  });
}

export function icon(ctx, name, x, y, zoom = 1) {
  bitmap(ctx, icons[name], colors, x, y, zoom);
}

function canvasAt(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

const iconImages = new Map();

export function drawIcons(root) {
  for (const image of root.querySelectorAll('img[data-icon]')) {
    const name = image.dataset.icon;
    if (!iconImages.has(name)) {
      const canvas = canvasAt(13, 13);
      const graphic = icons[name];
      icon(
        canvas.getContext('2d'),
        name,
        Math.floor((13 - graphic[0].length) / 2),
        Math.floor((13 - graphic.length) / 2),
      );
      iconImages.set(name, canvas.toDataURL());
    }
    image.src = iconImages.get(name);
  }
}

export function character(
  ctx,
  name,
  x,
  feet,
  { facing = 1, zoom = 1, step = 0, jump = false, embrace = false } = {},
) {
  const width = 15 * zoom;
  const height = 30 * zoom;
  const rows = name === 'vanya' ? vanya : lena;
  ctx.save();
  ctx.translate(Math.round(x) + (facing < 0 ? width : 0), Math.round(feet - height));
  ctx.scale(facing, 1);
  const stride = jump ? 2 : step;
  bitmap(ctx, stride ? rows.slice(0, 26) : rows, characterColors, 0, 0, zoom);
  if (stride) {
    const front = ['ddd', 'ddd', 'nNn', 'www'];
    const back = ['dd', 'dd', 'nNn', 'www'];
    bitmap(
      ctx,
      front,
      characterColors,
      (7 + stride) * zoom,
      (26 - (jump ? 2 : 0)) * zoom,
      zoom,
    );
    bitmap(
      ctx,
      back,
      characterColors,
      (3 - stride) * zoom,
      (25 + (jump ? -2 : 0)) * zoom,
      zoom,
    );
  }
  if (embrace) {
    const coat = name === 'vanya' ? '#393644' : '#c7798c';
    rect(ctx, coat, 9 * zoom, 12 * zoom, 7 * zoom, 3 * zoom);
    rect(ctx, characterColors.S, 15 * zoom, 12 * zoom, 2 * zoom, 3 * zoom);
  }
  ctx.restore();
}

const letters = {
  Д: ['01110', '01010', '01010', '01010', '10001', '11111', '10001'],
  О: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  В: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  С: ['01111', '10000', '10000', '10000', '10000', '10000', '01111'],
  Т: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  Р: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  Е: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  Ч: ['10001', '10001', '10001', '01111', '00001', '00001', '00001'],
  И: ['10001', '10011', '10011', '10101', '11001', '11001', '10001'],
  '!': ['11', '11', '11', '11', '11', '00', '11'],
};

export function drawTitle(image) {
  const canvas = canvasAt(47, 20);
  const ctx = canvas.getContext('2d');
  const lines = ['ДО', 'ВСТРЕЧИ!'];
  const passes = [
    { dx: 1, dy: 2, color: '#6b3e65' },
    { dx: 0, dy: 1, color: '#3d2a50' },
    { dx: 1, dy: 0, color: '#3d2a50' },
    { dx: -1, dy: 0, color: '#3d2a50' },
    { dx: 0, dy: -1, color: '#3d2a50' },
    { dx: 0, dy: 0, color: '#fff2d1' },
  ];
  for (const { dx, dy, color } of passes) {
    lines.forEach((line, lineIndex) => {
      let x = 1;
      for (const letter of line) {
        bitmap(ctx, letters[letter], { 1: color }, x + dx, 1 + lineIndex * 10 + dy, 1);
        x += letters[letter][0].length + 1;
      }
    });
  }
  image.src = canvas.toDataURL();
}
