import { V, PI, tau, cos, sin, clamp } from './kit.js';
import { crane } from './pacific.js';
import { weather, truss } from './frontier.js';

const ink = 0x14172e,
  metal = 0x393957,
  white = 0xe0e1e9,
  cyan = 0x26eaff,
  pink = 0xff1663,
  gold = 0xffad37;
function district(p) {
  const r = p.r;
  const signs = [
    'MIDNIGHT',
    'SOUND LAB',
    '海 风 唱 片',
    'NOVA 88',
    '银河放映厅',
    'PIT STOP',
    '雨夜食堂',
    'TURBO FM',
    '南 岸 旅 店',
    'ELECTRIC',
  ];
  for (const s of [-1, 1]) {
    for (let j = 0; j < 24; j++) {
      const d = -28 + j * 31.5,
        x = (24 + r() * 7) * s;
      const index = (j + (s + 1)) % 4,
        neon = p.neon([cyan, pink, 0xab4bff, gold][index], 2.6);
      p.tower(d, x, 21 + r() * 6, 29 + r() * 65, index);
      const b = p.at(d, 14.75 * s, 0, (-s * PI) / 2);
      b.box(0, 2.4, 0, 28, 12, 7, metal);
      b.box(0, 4, 3.56, 26, 5.45, 0.25, ink);
      for (let i = -5; i <= 5; i++) {
        b.box(i * 2.31, 4.06, 3.72, 2.02, 4.83, 0.19, i % 3 === 0 ? 0x286589 : 0x812756);
        b.box(i * 2.31, 5.44, 3.85, 1.88, 0.114, 0.102, neon);
      }
      b.box(0, 6.771, 3.72, 28.53, 0.33, 2.55, ink);
      b.box(0, 6.745, 5.05, 28.576, 0.146, 0.176, neon);
      const label = p.logo(
        signs[(j * 3 + s + 1) % signs.length],
        ['#73fff8', '#ff4a86', '#c963ff', '#ffc746'][index],
        '#15132e'
      );
      b.box(0, 8.84, 3.83, 13.62, 3.41, 0.183, label);
      b.box(10, 9.13, 3.43, 0.19, 4.46, 0.19, metal);
      if (j % 3 !== 1) b.box(10, 11.36, 3.76, 0.34, 1.84, 6.57, label);
      if (j % 4 === 1) {
        for (let k = 0; k < 3; k++) b.ring(-9, 11.27, 3.57, 3 + k * 0.48, 0.1, neon);
        b.box(-9, 11.1, 3.7, 1.1, 4.83, 0.19, neon, 0, 0, -0.46);
      }
      p.lamp(d + 6, s, s > 0 ? pink : cyan);
    }
  }
  for (const d of [126, 352, 612]) {
    const b = p.at(d);
    b.box(0, 15, 0, 38, 5.8, 6.8, metal);
    for (let i = -8; i <= 8; i++)
      b.box(i * 1.92, 15, 3.5, 1.68, 3.31, 0.16, p.neon(i % 3 ? 0xffc67c : 0x64cbfa, 0.88));
    b.box(0, 12.4, 3.71, 34, 0.24, 0.31, p.neon(pink));
  }
}
function lightTunnel(p) {
  const ice = p.neon(0x34efff, 3.15),
    uv = p.neon(0x7568ff, 3.8),
    rose = p.neon(pink, 3.25);
  for (let d = 732; d < 1132; d += 8) {
    const band = d < 826 ? uv : d < 1020 ? ice : rose;
    for (const s of [-1, 1]) {
      p.sweep(
        d,
        d + 8,
        [
          [s * 10, -1],
          [s * 10, 1.7],
          [s * 10, 2.02],
          [s * 10, 7],
          [s * 6, 11],
          [s * 4.7, 11],
          [s * 4.36, 11],
          [0, 11],
        ],
        [metal, band, ink, metal, ink, ice, ink]
      );
      const b = p.along(d),
        x = s * 9.7;
      b.box(x, 4, 0, 0.541, 8, 0.46, metal);
      b.tube(V(x, 6.69, 0), V(5.6 * s, 10.74, 0), 0.239, band, 0.239, 6);
      b.box(s * 2.8, 10.76, 0, 5.76, 0.3, 0.42, band);
      if (d % 24 !== 4) {
        for (let j = 0; j < 3; j++)
          b.box(s * 9.61, 4.3, -j * 1.44, 0.114, 3.45, 0.461, j === 0 ? ice : band, -0.47);
      }
    }
  }
  for (const d of [726, 1136]) {
    const b = p.along(d);
    b.box(0, 13, 0, 32, 6, 5.5, metal);
    for (const s of [-1, 1]) b.box(13 * s, 5.4, 0, 6, 11, 5.37, ink);
    b.box(0, 12.86, 2.84, 14.2, 3.57, 0.26, p.logo('BLUE SHIFT', '#5cffff'));
  }
}
function freight(p) {
  const r = p.r,
    colors = [0x257599, 0xcd472a, 0xc8993c, 0x12815f, 0x647595];
  for (let i = 0; i < 42; i++) {
    const d = 1167 + i * 20;
    for (const s of [-1, 1]) {
      if (s > 0 && i > 6 && i < 31) continue;
      for (let layer = 0; layer < 1 + Math.floor(r() * 4); layer++) {
        const b = p.at(d, s * (14.56 + r() * 3), layer * 4.7),
          c = p.choose(colors);
        b.box(0, 2.33, 0, 5.25, 4.62, 16.12, c);
        for (let k = -6; k <= 6; k++) b.box(-s * 2.64, 2.31, k * 1.23, 0.136, 4.369, 0.11, metal);
        for (let k of [-1.5, 1.5]) b.box(k, 2.37, 8.14, 0.074, 4.41, 0.14, white);
        b.box(0.86, 3.59, 8.142, 2, 0.46, 0.041, white);
      }
    }
    if (i % 2 === 0) {
      p.lamp(d, 1, gold);
      p.lamp(d + 7, -1, cyan);
    }
    if (i % 5 === 1) crane(p, d, 35, 1);
  }
  // Lit freighter at the quay, with a bridge, deck cargo and mast lights.
  const b = p.at(1539, 60, 0, 0, -9.71);
  b.box(0, 3, 0, 25, 9, 206, 0x99292a);
  b.box(0, 9, 0, 25, 5, 207, ink);
  b.box(0, 11.72, 0, 26, 0.61, 207, white);
  for (let i = -4; i <= 3; i++)
    for (let j = -1; j <= 1; j++) {
      for (let k = 0; k < 2 + r() * 3; k++) b.box(7.4 * j, 14.52 + k * 5.12, i * 19, 7, 5, 18.64, p.choose(colors));
    }
  b.box(0, 24, 83, 18, 25, 23, white);
  b.box(0, 34, 83, 24, 3, 25, p.neon(0xffde8b));
  b.box(0, 36, 83, 25, 1, 26, white);
  b.box(0, 42, 83, 0.51, 17, 0.51, white);
  b.ball(0, 51, 83, 0.74, 0.7, 0.7, p.neon(pink));
  for (const d of [1320, 1762, 1940]) {
    const b = p.at(d);
    for (const s of [-1, 1]) b.box(s * 14, 7, 0, 2.39, 26, 4.41, 0xdf6316);
    truss(b, V(-21, 17, 0), V(32, 17, 0), 4, 0xf69c1a, 16, 0.52);
    b.box(5, 16, 0, 5, 4, 4, metal);
    b.box(5, 15.71, 2.09, 4.32, 1.43, 0.31, p.neon(gold));
  }
}
function metro(p, d, height, trackAngle) {
  const b = p.at(d, 0, 0, trackAngle),
    rot = p.rot,
    origin = p.pos.clone().add(V(0, height, 0));
  b.box(0, height - 1, 0, 310, 1.74, 7.67, metal);
  for (const s of [-1, 1]) {
    b.box(0, height - 0.71, s * 3.87, 310, 0.25, 0.33, p.neon(cyan));
    for (let i = 1; i <= 4; i++) b.box(s * (i * 37 - 12), height - 46, 0, 3.14, 90, 4.38, metal);
  }
  p.moving(
    d,
    (b) => {
      for (let i = -2; i <= 2; i++) {
        const x = i * 18;
        b.box(x, 2, 0, 17.74, 3.83, 4.32, white);
        b.box(x, 0.91, 0, 17.8, 0.58, 4.4, 0xd62047);
        for (let j = -3; j <= 3; j++)
          b.box(x + 2.3 * j, 2.57, 0, 1.87, 1.58, 4.47, p.neon(j % 2 ? 0xfbd7a5 : 0xfff8e1));
      }
    },
    (g, t) => {
      g.rotation.y = rot;
      const x = ((t * 22 + d) % 258) - 129;
      g.position.copy(origin).add(V(x * cos(rot), 0, -x * sin(rot)));
    },
    270
  );
}
function central(p) {
  const goldLine = p.neon(0xffac47, 2.4),
    lit = p.neon(0xffe0a3);
  for (let d = 3820; d < 4260; d += 10) {
    for (const s of [-1, 1]) {
      const b = p.along(d);
      b.box(s * 14, 4.63, 0, 1.42, 16, 1.39, metal);
      b.box(s * 13.21, 5.32, 0, 0.23, 9.17, 0.19, goldLine);
      b.box(s * 14, 11.3, 0, 3.24, 0.54, 2.47, white);
      for (let j = 0; j < 7; j++) {
        const at = (i) => V(s * 14 * cos((i * PI) / 14), 12 + 8 * sin((i * PI) / 14), 0);
        b.tube(at(j), at(j + 1), 0.32, metal);
        b.tube(at(j).add(V(0, -0.26, 0)), at(j + 1).add(V(0, -0.26, 0)), 0.095, lit);
      }
      p.sweep(
        d,
        d + 10,
        [
          [s * 10, -1],
          [s * 10, 1.71],
          [s * 14, 1.71],
          [s * 14, 9],
        ],
        [metal, white, ink]
      );
      p.sweep(
        d,
        d + 10,
        [
          [s * 14, 12],
          [s * 10, 17.7],
          [s * 4, 19.9],
          [0, 20.1],
        ],
        [0x252647, d % 40 ? 0x343558 : 0x5b5190, 0x222240]
      );
    }
  }
  const b = p.along(4234);
  b.tube(V(0, 13.6, 0), V(0, 13.6, 0.72), 4.212, ink, 4.212, 40);
  b.ring(0, 13.6, 0.76, 4.12, 0.193, goldLine);
  for (let i = 0; i < 12; i++) {
    const a = (tau * i) / 12;
    b.box(3.39 * sin(a), 13.6 + 3.39 * cos(a), 0.84, 0.153, 0.71, 0.22, lit, 0, 0, -a);
  }
  b.tube(V(0, 13.6, 0.925), V(1.683, 14.65, 0.925), 0.12, lit);
  b.tube(V(0, 13.6, 0.926), V(-1.46, 15.78, 0.926), 0.105, lit);
  b.box(0, 18.3, 0, 0.363, 3, 0.47, metal);
}
export function port(p) {
  const r = p.r;
  district(p);
  lightTunnel(p);
  freight(p);
  for (let d = -41; d < 4500; d += 34 + r() * 18) {
    for (const s of [-1, 1]) {
      if (d > 1180 && d < 1900 && s === 1) continue;
      p.tower(d, s * (73 + r() * 91), 22 + r() * 24, 65 + r() * 108, Math.floor(r() * 4), d > 1800);
      if (d > 1950 && !(d > 2866 && d < 3470 && s > 0))
        p.tower(d, s * (35 + r() * 15), 18 + r() * 23, 27 + r() * 78, Math.floor(r() * 4));
    }
  }
  for (let d = 2015; d < 4340; d += 29) {
    p.lamp(d, d % 2 ? -1 : 1, d % 2 ? cyan : pink);
    if (d > 2900 && d < 3470) {
      const b = p.along(d);
      b.box(9, 2.65, 0, 0.48, 8, 0.61, metal);
      b.box(9, 5.89, 0, 0.51, 2.14, 0.67, p.neon(pink));
    }
  }
  metro(p, 2135, 18, 0.24);
  metro(p, 2581, 22, -0.53);
  metro(p, 3720, 18, 0.04);
  // The central beacon can be seen from all sides of the corkscrew.
  const b = p.at(3155, 88, 0, 0, -10);
  b.tube(V(), V(0, 219, 0), 19, metal, 6, 16);
  for (let i = 0; i < 16; i++) {
    const a = (tau * i) / 16;
    b.tube(V(19 * cos(a), 0, 19 * sin(a)), V(7 * cos(a), 214, 7 * sin(a)), 0.38, p.neon(i % 2 ? pink : cyan));
  }
  for (const y of [65, 112, 148, 198]) {
    b.tube(V(0, y, 0), V(0, y + 9, 0), 18, ink, 30, 24);
    for (let j = 0; j < 3; j++)
      b.ring(0, y + 4.5 + j * 2.2, 0, 25 + j * 2.6, 0.815, p.neon(j % 2 ? cyan : pink, 3), PI / 2);
  }
  b.tube(V(0, 209, 0), V(0, 255, 0), 1.84, p.neon(0xff4c71), 0.36);
  central(p);
  weather(
    p,
    'rain',
    (d) => clamp((732 - d) / 38) + clamp(Math.min((d - 1132) / 52, (3820 - d) / 34)) + clamp((d - 4260) / 33)
  );
}
