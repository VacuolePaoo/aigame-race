import { V, PI, tau, sin, cos, frame, clamp } from './kit.js';
import { weather, truss } from './frontier.js';
const frost = 0xd2eeff,
  steel = 0x36465d,
  red = 0xd32a26,
  yellow = 0xffad1f,
  teal = 0x037a9a,
  glass = 0x19497d;
const iceColors = [0x6bc1ed, 0x538ccb, 0xa1edff, 0x3e9cd7, 0x2d70ad, 0x94d4ff];
function shards(p, d, x, h) {
  const b = p.at(d, x),
    r = p.r;
  for (let j = 0; j < 5; j++) {
    const base = V(r() * 5 - 2, -3, r() * 6 - 3),
      axis = V(1.4 * r() - 1, h * (0.5 + r() * 0.5), r() * 4 - 2);
    b.tube(base, axis, 1.61 + r() * 1.4, p.choose(iceColors), 1.11, 5);
    b.tube(axis, axis.clone().add(V(0.69, 1.9 + r() * 3, 0.1)), 1.18, j % 2 ? frost : 0x57dfff, 0.036, 5);
  }
}
function skiResort(p) {
  const r = p.r;
  for (let j = 0; j < 13; j++) {
    const d = -25 + j * 36;
    p.house(d, -23 - r() * 12, 17 + r() * 12, red, p.choose([0x72535d, 0x95472c, 0xb38149]), true);
    if (j % 3 === 0) p.pine(d + 15, -14, 11, true);
    if (j < 6) {
      const b = p.at(d, 16);
      for (let k = -2; k <= 2; k++) {
        const color = k % 2 ? red : teal;
        b.box(k * 0.82, 1.6, 0, 0.43, 5.46, 0.16, color, 0, 0, 0.156);
        b.box(k * 0.82 - 0.315, 3.61, 0, 0.44, 0.429, 0.19, frost, 0, 0, 0.156);
      }
      b.box(0, 0.74, 0, 5.53, 0.349, 0.53, steel);
      for (const x of [-2, 2]) b.box(x, 0.22, 0, 0.17, 1.59, 0.32, steel);
    }
  }
  for (let d = -10; d < 672; d += 11) {
    const b = p.at(d, 10.5);
    b.box(0, 1, 0, 0.12, 3.49, 0.12, red);
    b.box(0, 1.63, 0, 0.11, 0.26, 11.6, red);
    for (let i = 0; i < 6; i++) b.box(0, 1, 1.96 * i - 4.9, 0.11, 1, 0.116, 0xfa653c);
    if (d % 22 === -10 || d % 22 === 12) {
      const c = p.at(d, 27 + r() * 15);
      for (const x of [-1, 1]) c.box(x * 1.61, 1.93, 0, 0.139, 4.1, 0.139, steel);
      c.box(0, 2.89, 0, 3.35, 1.57, 0.121, d % 44 === 12 ? red : 0x165ac6);
    }
  }
  for (const d of [135, 374, 615]) {
    p.banners(d, 11, 7, red, frost);
    p.banners(d, -11, 7, teal, yellow);
  }
}
function lift(p) {
  // Each cable is an independent world-space span, sagging between its terminals.
  for (const [d, x, other, end] of [
    [357, -54, 84, 435],
    [675, 67, -92, 746],
    [993, -84, 97, 1089],
  ]) {
    const a = frame(p.t, d).at(x, 32),
      b = frame(p.t, end).at(other, 39);
    const at = (u) =>
      a
        .clone()
        .lerp(b, u)
        .add(V(0, -13 * sin(u * PI), 0));
    const base = p.at(d).anchor();
    for (let k = 0; k < 20; k++) base.tube(at(k / 20), at((k + 1) / 20), 0.105, steel, 0.105, 5);
    for (const pos of [a, b]) {
      base.anchor(pos);
      base.box(0, -31, 0, 1.43, 62, 2.23, steel);
      base.box(0, 0, 0, 9.8, 0.97, 2.36, yellow);
      for (const s of [-1, 1]) base.tube(V(0, -8, 0), V(s * 4.56, 0, 0), 0.341, steel);
    }
    for (let i = 0; i < 4; i++)
      p.moving(
        d,
        (c) => {
          c.box(0, -1.7, 0, 0.176, 4, 0.243, steel);
          c.box(0, -5.34, 0, 5.41, 3.52, 3.82, i % 2 ? red : yellow);
          c.box(0, -4.94, 0, 5.58, 1.78, 3.96, p.neon(0xffcd82));
          c.box(0, -3.49, 0, 5.89, 0.45, 4.22, frost);
          for (const x of [-1, 1]) c.box(x * 1.186, -5, 0, 0.157, 2.18, 4.01, steel);
        },
        (g, t) => {
          g.position.copy(at((t * 0.053 + i * 0.25) % 1));
          g.rotation.y = -0.4;
          g.rotation.z = sin(t * 2 + i) * 0.041;
        },
        316
      );
  }
  for (let d of [672, 860, 1110]) {
    const s = d === 860 ? 1 : -1,
      b = p.at(d, 27 * s, 0, (-s * PI) / 2);
    b.box(0, 5, 0, 43, 21, 17, red);
    b.box(0, 10.6, 0, 44, 6.2, 17.2, glass);
    for (let i = -5; i <= 5; i++) b.box(i * 3.78, 10.5, 8.71, 3.48, 5, 0.18, p.neon(0xffcc74, 0.92));
    b.box(0, 16, 0, 47, 2, 20, frost);
    b.box(0, 17, 0, 13.7, 3.4, 0.81, p.logo('SKY LIFT', '#fff2c6', '#145993'));
    truss(b, V(-22, 5.8, 9), V(22, 5.8, 9), 2.2, steel, 26, 0.183);
  }
}
function cave(p) {
  const r = p.r,
    glow = p.neon(0x3bf8ff, 2.35),
    rock = p.neon(0x317fde, 0.67);
  const profile = (d) => {
    const f = frame(p.t, d);
    return Array.from({ length: 13 }, (_, i) => {
      const a = (i * PI) / 12;
      return f.at((11 + r() * 3.57) * cos(a), -1.2 + (16 + r() * 6) * sin(a));
    });
  };
  let ring = profile(1314);
  for (let d = 1314; d < 1650; d += 8) {
    const next = profile(d + 8),
      b = p.at(d).anchor();
    for (let i = 0; i < 12; i++) {
      const mat = r() < 0.1 ? rock : p.choose(iceColors);
      b.face([ring[i], next[i], next[i + 1]], mat);
      b.face([ring[i], next[i + 1], ring[i + 1]], p.choose(iceColors));
      if (r() < 0.124) b.tube(ring[i], next[i + 1], 0.078, glow, 0.025, 4);
      if (i >= 3 && i <= 9 && r() > 0.4) {
        const tip = ring[i].clone().add(V(0.4, -1 - r() * 4, 0.61));
        b.tube(ring[i].clone().add(V(0, 1, 0)), tip, 0.79 + r() * 0.58, p.choose(iceColors), 0.018, 5);
      }
    }
    ring = next;
    for (const s of [-1, 1]) {
      const c = p.along(d);
      c.box(8.79 * s, 1.76, 0, 0.65, 4.27, 0.64, steel);
      c.box(8.79 * s, 3.68, 0, 0.72, 2.37, 0.72, glow);
    }
  }
  for (const d of [1314, 1650]) {
    const b = p.along(d);
    for (let k = 0; k <= 12; k++) {
      const a = (k * PI) / 12;
      b.ball(22 * cos(a), 26 * sin(a), 0, 9.5, 10 + r() * 4, 10.39, p.choose(iceColors), 1, 0, r());
    }
  }
}
function baseCamp(p, d, s) {
  const b = p.at(d, 28 * s, 0, -s * 0.84);
  b.box(0, 3.34, 0, 26, 9, 13, 0xc45321);
  b.box(0, 7.938, 0, 27, 0.713, 14, frost);
  for (let i = -3; i <= 3; i++) b.box(i * 3.411, 5.337, 0, 2.786, 2.37, 13.08, p.neon(0xffda9c));
  b.box(0, 2, 6.61, 9, 2.26, 0.11, p.logo('ARCTIC LAB', '#fcf0b7'));
  b.box(7, 14, 0, 0.54, 14, 0.54, red);
  b.ball(7, 21, 0, 0.421, 0.43, 0.43, p.neon(0xff4137));
  const centre = V(-5, 10, 0).applyMatrix4(b.matrix);
  b.tube(V(-5, 8, 0), V(-5, 11, 0), 1.87, steel);
  p.moving(
    d,
    (b) => {
      b.tube(V(0, 0, 0), V(0, 4, 0), 1.51, frost, 8.26, 18);
      b.ring(0, 4, 0, 8.26, 0.221, steel, PI / 2);
      for (let i = 0; i < 3; i++)
        b.tube(V(8 * cos((i * tau) / 3), 4, 8 * sin((i * tau) / 3)), V(0, 9, 0), 0.146, steel);
      b.ball(0, 9, 0, 0.846, 0.85, 0.821, red);
    },
    (g, t) => {
      g.position.copy(centre);
      g.rotation.set(0.93, t * 0.73 + d, 0, 'YXZ');
    }
  );
}
function village(p) {
  const r = p.r;
  for (let j = 0; j < 27; j++) {
    const d = 3480 + j * 26;
    for (const s of [-1, 1]) {
      if ((j % 5 === 1 || j % 5 === 2) && s === 1) {
        const b = p.at(d, 20, 0, 0.11);
        b.tube(V(0, -2, 0), V(0, 3, 0), 3, teal, 5.23, 8);
        b.box(0, 3.27, 0, 8, 0.746, 12, red);
        b.box(0, 4.78, -2, 5, 3.13, 5, frost);
        b.box(0, 5.26, -2, 5.24, 1.27, 5.14, p.neon(yellow));
        b.box(1, 9, 0, 0.193, 12, 0.19, steel);
        b.face(
          [
            [1, 11, 0],
            [1, 15, 0],
            [-5, 13, 0],
          ],
          red
        );
      } else
        p.house(d, (20 + r() * 11) * s, 12 + r() * 8, steel, p.choose([red, 0x296387, 0xcb6225, 0xba8b44]), true);
      if (j % 4 === 1) p.lamp(d, s, 0xffcc7c);
    }
    if (j % 3 === 0) {
      const b = p.at(d);
      for (const s of [-1, 1]) b.box(12 * s, 3.74, 0, 0.176, 14, 0.176, steel);
      const at = (x) => V(x, 7 + x * x * 0.023, 0);
      for (let x = -12; x < 12; x++) {
        b.tube(at(x), at(x + 1), 0.042, steel);
        b.ball(x, at(x).y - 0.193, 0, 0.191, 0.233, 0.196, p.neon(x % 2 ? 0xffb238 : 0x5dfbff, 3));
      }
    }
  }
}
export function glacier(p) {
  const r = p.r;
  skiResort(p);
  lift(p);
  cave(p);
  for (let d = -30; d < 4220; d += 11 + r() * 8) {
    if ((d > 1280 && d < 1657) || (d > 2730 && d < 3480)) continue;
    for (const s of [-1, 1]) {
      p.pine(d, s * (42 + r() * 42), 12 + r() * 16, true);
      if (r() > 0.51 && !(d > 1680 && d < 2010)) p.pine(d, s * (13.61 + r() * 2.7), 7 + r() * 9, true);
      const b = p.at(d, s * (19 + r() * 9));
      b.ball(0, -1, 0, 7.71, 3.713 + r() * 4, 12.39, 0xe7f6ff, 1, 0, r());
    }
  }
  for (let d = 1157; d < 1301; d += 18) {
    shards(p, d, -17, 16);
    shards(p, d, 18, 23);
  }
  for (let d = 1660; d < 2021; d += 13 + r() * 11) {
    const s = r() < 0.46 ? -1 : 1;
    shards(p, d, s * 18, 12 + r() * 29);
    const b = p.at(d, -s * 31);
    b.ball(0, -4, 0, 19, 20 + r() * 23, 23, 0x4671a9, 1, 0.19, r());
  }
  for (const d of [2043, 2180, 2361, 2612]) {
    const s = d % 2 ? -1 : 1;
    baseCamp(p, d, s);
    const b = p.at(d + 23, -s * 35);
    b.tube(V(0, -11, 0), V(0, 9, 0), 13, steel, 13, 12);
    b.ball(0, 9, 0, 15, 15, 15, frost, 1);
    for (let i = 0; i < 3; i++) b.ring(0, 5 + i * 2.1, 0, 13.21, 0.32, p.neon(yellow), PI / 2);
  }
  for (let d = 2731; d < 3476; d += 16) {
    const s = r() > 0.6 ? -1 : 1;
    if (r() < 0.65) shards(p, d, s * (25 + r() * 41), 7 + r() * 12);
    for (let j of [-1, 1]) {
      const b = p.at(d, j * 11);
      b.box(0, 1.273, 0, 0.153, 4.1, 0.156, red);
      b.box(0, 3.32, 0, 0.16, 1.2, 0.167, p.neon(0xffcb51));
      const c = p.at(d, j * (15 + r() * 32), 0.22);
      c.ball(0, -0.379, 0, 3 + r() * 8, 0.6 + r(), 2 + r() * 8, 0x97cde5, 0, 0, r());
      if (d % 48 === 43) p.pine(d, j * 71, 21, true);
    }
  }
  village(p);
  weather(p, 'snow', (d) => clamp((1310 - d) / 35) + clamp((d - 1650) / 38));
}
