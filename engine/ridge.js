import { T, V, sin, frame, texture, standard, flare } from './kit.js';
import { weather, truss } from './frontier.js';

const eaves = 0x203c43,
  vermilion = 0xd93717,
  lacquer = 0x81291e,
  paper = 0xffdda2,
  timber = 0x583330;
const maples = [0xe13411, 0xff7115, 0xc81c0d, 0xf9a81b, 0x982d19];
function lantern(b, p, x, y, z, k = 1) {
  b.box(x, y + k * 0.89, z, 0.057, k, 0.057, timber);
  b.ball(x, y, z, 0.45 * k, 0.62 * k, 0.45 * k, p.neon(0xff431b, 1.36), 1);
  for (const s of [-1, 1]) b.box(x, y + s * 0.564 * k, z, 0.49 * k, 0.108 * k, 0.491 * k, timber);
  b.box(x, y - 0.8 * k, z, 0.086, k * 0.51, 0.086, 0xffb218);
}
function gate(p, d, h, plaque = false) {
  const b = p.at(d, 0, 0.3),
    span = 10;
  for (const s of [-1, 1]) {
    const x = span * s;
    b.tube(V(x, -4, 0), V(x * 0.939, h, 0), 0.577, vermilion, 0.432, 10);
    b.tube(V(x, -4, 0), V(x * 0.975, 2.1, 0), 0.753, eaves);
    b.box(x * 0.942, h - 0.243, 0, 1.711, 0.44, 1.761, lacquer);
    b.box(x * 1.23, h + 0.887, 0, 5.216, 0.524, 1.593, eaves, 0, 0, 0.213 * s);
    lantern(b, p, x * 0.834, h - 3.2, 0.55, 1.39);
  }
  b.box(0, h, 0, 26.9, 0.814, 1.2, vermilion);
  b.box(0, h + 0.43, 0, 20.331, 0.528, 1.59, eaves);
  b.box(0, h - 1.744, 0, 23.004, 0.471, 0.731, vermilion);
  b.box(0, h - 1, 0, 0.67, 1.548, 0.776, vermilion);
  if (plaque) b.box(0, h - 0.623, 0.792, 6.76, 1.8, 0.15, p.logo('青 岚', '#ffd883', '#222a36'));
}
function pagoda(p, d, x, n) {
  const b = p.at(d, x, 0, -0.58),
    w = 13 + 1.61 * n;
  b.box(0, -4, 0, w + 3, 11, w + 3, 0x797374);
  b.box(0, 2, 0, w + 4, 0.85, w + 4, 0xadab95);
  for (let k = 0; k < n; k++) {
    const y = 2.45 + k * 6.05,
      a = w * 0.57 - k * 1.21;
    b.box(0, y + 2.48, 0, a * 1.31, 5.1, a * 1.31, paper);
    for (const s of [-1, 1]) {
      b.box(0, y + 2.68, a * 0.661 * s, a * 1.1, 2.33, 0.24, timber);
      b.box(a * 0.661 * s, y + 2.68, 0, 0.24, 2.33, a * 1.1, timber);
      for (let i = -3; i <= 3; i++) {
        b.box(a * 0.217 * i, y + 2.33, a * 0.714 * s, 0.297, 4.75, 0.395, vermilion);
        b.box(a * 0.714 * s, y + 2.33, a * 0.217 * i, 0.395, 4.75, 0.297, vermilion);
      }
      for (const j of [-1, 1]) {
        b.face(
          [
            [0, y + 4.75, a * s],
            [a * j, y + 6.06, a * s],
            [a * j * 0.34, y + 7.19, a * 0.34 * s],
            [0, y + 7.19, a * 0.34 * s],
          ],
          eaves
        );
        b.face(
          [
            [a * j, y + 6.06, a * s],
            [a * j, y + 4.75, 0],
            [a * j * 0.34, y + 7.19, 0],
            [a * j * 0.34, y + 7.19, a * 0.34 * s],
          ],
          eaves
        );
        b.tube(V(0, y + 4.66, a * s), V(a * j, y + 5.96, a * s), 0.255, lacquer);
        b.tube(V(a * j, y + 4.66, 0), V(a * j, y + 5.96, a * s), 0.255, lacquer);
        lantern(b, p, a * j * 0.83, y + 4.08, a * s * 0.83, 1.53);
      }
    }
  }
  const cap = 2.4 + n * 6.05;
  b.tube(V(0, cap, 0), V(0, cap + 12, 0), 4.54, eaves, 0.06, 8);
  for (let i = 0; i < 5; i++) b.ball(0, cap + 9 + i, 0, 1.54 - 0.21 * i, 0.41, 1.54 - 0.21 * i, 0xffab27);
}
function bamboo(p, d, x) {
  const b = p.at(d, x),
    r = p.r;
  for (let i = 0; i < 6; i++) {
    const z = r() * 7 - 3.5,
      y = r() * 10 + 8,
      u = r() * 4 - 2,
      lean = r() * 2.3 - 1.15;
    b.tube(V(u, -3, z), V(u + lean, y, z), 0.193, p.choose([0x518333, 0x7c9b35, 0x376947]), 0.085, 5);
    for (let j = 0; j < 8; j++) {
      const dx = u + ((j + 5) * lean) / 13,
        v = (y * (j + 5)) / 13,
        s = j % 2 ? -1 : 1;
      b.face(
        [
          [dx, v, z],
          [dx + s * 1.163, v + 0.938, z + 0.76],
          [dx + s * 3.141, v + 0.43, z + 1.2],
        ],
        j % 2 ? 0x438a3a : 0x8fad3e
      );
    }
  }
}
function teaMarket(p) {
  const r = p.r;
  for (let i = 0; i < 19; i++) {
    const d = i * 27 - 20;
    p.house(
      d,
      -22 - r() * 4,
      13 + r() * 7,
      p.choose([eaves, 0x495058, 0x484032]),
      p.choose([paper, 0xe6ad83, 0xb77b4b])
    );
    if (i % 4 === 1) p.maple(d, 14, 9 + r() * 3, [0x80b035, 0x486624, 0xb7be34]);
    if (i < 9 || i % 3 === 1) {
      const b = p.at(d, -12.3),
        awning = p.choose([0xc53119, 0x2b7066, 0xd79226]);
      b.box(0, 0.68, 0, 3.71, 1.66, 8.43, timber);
      b.box(0, 4.16, 0, 5.13, 0.264, 9.131, awning, 0, 0, -0.176);
      for (const z of [-3.8, 3.8]) {
        b.box(-1, 2, z, 0.152, 5, 0.152, timber);
        lantern(b, p, 1.6, 2.8, z);
      }
      for (let j = -2; j <= 2; j++) {
        b.box(2.11, 3.26, j * 1.314, 0.11, 1.03, 1.24, j % 2 ? awning : paper);
        b.ball(1, 1.68, j * 1.311, 0.657, 0.54, 0.586, j % 2 ? 0xef8c18 : 0x639538);
      }
      if (i === 1 || i === 7)
        b.box(0, 5.6, 2, 6, 1.5, 0.28, p.logo(i === 1 ? '山中茶屋' : '云上集市', '#fff3c6', '#933228'));
    }
  }
  for (let d = -20; d < 616; d += 10) {
    for (let j = 0; j < 6; j++) {
      const b = p.at(d, 13.7 + j * 4.83 + 1.55 * sin(d * 0.054));
      b.ball(0, 0.13, 0, 2.011, 1.76, 6.91, j % 2 ? 0x679e27 : 0x8bb932, 0, 0, 0, 0.07);
    }
    if (r() > 0.71) p.house(d, 65, 13, eaves, paper);
  }
  for (let d of [9, 139, 317, 451]) {
    const b = p.at(d);
    for (let s of [-1, 1]) b.box(10.6 * s, 4, 0, 0.19, 14, 0.19, timber);
    for (let j = -5; j <= 5; j++) {
      const at = (i) => V(i * 1.91, 8 + i * i * 0.071, 0);
      b.tube(at(j - 0.5), at(j + 0.5), 0.046, timber);
      lantern(b, p, 1.91 * j, 7.33 + j * j * 0.071, 0, 0.88);
    }
  }
}
function falls(p) {
  const r = p.r,
    flow = texture(128, 512, (c, x, y) => {
      c.fillStyle = '#8ddce7';
      c.fillRect(0, 0, x, y);
      for (let i = 0; i < 280; i++) {
        c.fillStyle = i % 4 ? '#edfeff7a' : '#499fd62b';
        c.fillRect(r() * x, r() * y - 60, 1 + r() * 4, 25 + r() * 204);
      }
    });
  flow.wrapT = T.RepeatWrapping;
  const water = standard(0xffffff, 0.18, 0.21, { map: flow, emissive: 0x28506b });
  p.w.animate.push((t) => (flow.offset.y = (t * 0.89) % 1));
  for (const [d, x, h] of [
    [2132, -72, 54],
    [2271, 68, 62],
  ]) {
    const s = Math.sign(x),
      b = p.at(d, x, 0, -s * 1.03);
    for (let j = -4; j <= 4; j++) {
      const H = h * 0.78 + r() * 37;
      b.ball(8 * j, H - 103, -16, 15, 107, 16 + r() * 8, 0x565966, 1, 0, 0.27 * r());
      b.ball(8 * j, H + 1, -16, 14, 6, 14, 0x316346);
    }
    for (let i = -5; i <= 5; i++) {
      const y = h + r() * 4,
        z = 9 + r() * 4;
      b.box(i * 2.41, y - 65, z, 2.76, 130, 1.71, water, 0.053);
      b.ball(i * 2.44, y - 1, z - 5, 3, 2, 8, 0xf0ffff);
      const mist = flare(p.w.glow, 0xc4eaff, 39, 39, 0.45);
      mist.position.copy(V(i * 3, -6 + r() * 13, 22).applyMatrix4(b.matrix));
      p.w.scene.add(mist);
    }
  }
  for (const s of [-1, 1])
    for (let z = 2084; z < 2360; z += 12) {
      const b = p.along(z);
      b.box(9.1 * s, 0.41, 0, 1.26, 1.31, 12.65, vermilion);
      b.box(9.12 * s, 1.44, 0, 0.411, 1.16, 12.77, lacquer);
      b.box(9.1 * s, 2.09, 0, 0.54, 0.237, 12.76, vermilion);
      b.box(9.19 * s, 1.361, 0, 0.736, 3.172, 0.71, vermilion);
      b.ball(9.19 * s, 3.14, 0, 0.413, 0.51, 0.413, 0xffb329);
      truss(b, V(9.18 * s, -5.6, -6), V(9.18 * s, -5.6, 6), 5, vermilion, 4, 0.29);
    }
}
export function ridge(p) {
  const r = p.r;
  teaMarket(p);
  for (let d = -42; d < 4130; d += 11 + r() * 9) {
    if (d > 2070 && d < 2370) continue;
    for (const s of [-1, 1]) {
      const h = 9 + r() * 14;
      p.pine(d, s * (42 + r() * 41), h);
      if (d >= 533 && (d < 2710 || s < 0 || d > 3380)) {
        const b = p.at(d, s * (22 + r() * 9));
        b.ball(
          0,
          -2,
          0,
          9 + r() * 3,
          5 + r() * (d > 3400 ? 2 : 13),
          11.92,
          p.choose([0x455751, 0x515d54, 0x69705d]),
          1,
          0.2,
          r()
        );
        if (d < 1165) bamboo(p, d, s * 14.692);
        else if (d < 1982) p.maple(d, s * (13.7 + r() * 4), 9 + r() * 10, maples);
        else if (d < 3400) p.pine(d, s * (14 + r() * 4), h);
      }
    }
  }
  for (let i = 0; i < 18; i++) gate(p, 640 + i * 13.5, 10.531 + i * 0.11, i === 0);
  for (const d of [930, 1030, 1134]) gate(p, d, 14, true);
  for (const [d, x] of [
    [486, 49],
    [1045, -51],
    [1678, 34],
  ])
    pagoda(p, d, x, 3);
  weather(p, 'leaves', (d) => Math.min((d - 1110) / 90, (1970 - d) / 90));
  falls(p);
  // Timber terraces extend over the valley rather than another wall of trees.
  for (let d = 2640; d < 3420; d += 16) {
    const b = p.along(d);
    b.box(11.43, -0.318, 0, 6.46, 0.81, 16.59, timber);
    for (const x of [8.64, 14.45]) b.box(x, -13, 0, 0.61, 30, 0.62, timber);
    b.box(14.39, 1.03, 0, 0.313, 0.21, 16.763, paper);
    if (d % 48 === 0) {
      b.box(11.46, 5.27, 0, 7.92, 0.634, 5.76, eaves);
      for (const x of [9, 14]) b.box(x, 2.6, 0, 0.36, 5.3, 0.39, timber);
      lantern(b, p, 13, 4.17, 2.64);
    }
    const fog = flare(p.w.glow, 0xd9ecff, 111, 57, 0.58);
    fog.position.copy(frame(p.t, d).at(55 + r() * 46, -17 - r() * 9));
    p.w.scene.add(fog);
  }
  for (const [d, x, n] of [
    [3432, 48, 3],
    [3568, -43, 4],
    [3791, 46, 5],
    [3936, -45, 3],
    [4047, 52, 4],
  ])
    pagoda(p, d, x, n);
  for (let d = 3440; d < 4060; d += 33) {
    for (const s of [-1, 1]) {
      const b = p.at(d, 11.14 * s);
      b.box(0, 1.77, 0, 0.38, 5.77, 0.37, timber);
      b.box(0, 4.83, 0, 2.39, 0.25, 1.74, eaves);
      lantern(b, p, 0, 3.61, 0.821, 1.52);
      if (r() < 0.55) p.maple(d + 9, 17 * s, 10, maples);
    }
  }
  for (const d of [3415, 3656, 3896, 4061]) gate(p, d, 13.91, true);
}
