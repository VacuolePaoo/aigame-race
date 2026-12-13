import { V, PI, tau, sin, cos, frame } from './kit.js';
import { truss } from './frontier.js';

const rust = 0x9f3e25,
  sand = 0xffbe6c,
  basalt = 0x572e36,
  iron = 0x394053,
  ivory = 0xffebcb,
  scarlet = 0xcb281b;
const layers = [0x9c4429, 0xcc6129, 0x873725, 0xda7642, 0xb14a29, 0xea9a55];
// Strata share vertices within each butte. No gap between bands, even on an overhang.
function massif(p, d, x, w, H) {
  const r = p.r,
    b = p.at(d, x),
    n = 9;
  if (!p.clear(d, p.pos, w * 1.2)) return;
  const cuts = Array.from({ length: n }, (_, i) => {
    const a = ((i + r() * 0.41) * tau) / n,
      k = 0.82 + r() * 0.25;
    return [w * cos(a) * k, w * sin(a) * k, H * (r() - 0.5) * 0.061];
  });
  const levels = [
    [-42, 1],
    [H * 0.14, 1],
    [H * 0.37, 0.81],
    [H * 0.43, 0.84],
    [H * 0.48, 0.74],
    [H * 0.8, 0.57],
    [H * 0.9, 0.63],
    [H, 0.58],
  ];
  let prev;
  for (let j = 0; j < levels.length; j++) {
    const [y, k] = levels[j],
      ring = cuts.map(([x, z, v]) => V(x * k, y + v, z * k));
    if (prev)
      for (let i = 0; i < n; i++) {
        const o = (i + 1) % n;
        b.face([ring[i], prev[i], prev[o], ring[o]], layers[(j - 1) % 6]);
        if (j === levels.length - 1) b.face([ring[i], ring[o], [0, H, 0]], sand);
      }
    prev = ring;
  }
}
function plants(p, d, x) {
  const r = p.r,
    b = p.at(d, x),
    h = 2 + r() * 5,
    c = p.choose([0x3a6d52, 0x458451, 0x45745f]);
  if (r() < 0.42) {
    b.tube(V(0, -1, 0), V(0, h, 0), 0.37, c, 0.32, 7);
    b.ball(0, h, 0, 0.32, 0.38, 0.32, c);
    for (const s of [-1, 1]) {
      const y = h * (0.29 + r() * 0.22),
        x = s * (0.7 + r() * 0.67);
      b.tube(V(0, y, 0), V(x, y + 0.34, 0), 0.234, c, 0.198, 6);
      b.tube(V(x, y + 0.26, 0), V(x, y + h * 0.38, 0), 0.227, c, 0.16, 6);
      b.ball(x, y + h * 0.38, 0, 0.19, 0.29, 0.19, r() < 0.4 ? 0xff4940 : c);
    }
  } else {
    for (let j = 0; j < 11; j++) {
      const a = j * 2.4,
        w = 0.69 + r() * 1.24;
      b.face(
        [
          [0, -0.21, 0],
          [0.49 * cos(a + 0.6), 0.46, 0.49 * sin(a + 0.6)],
          [w * cos(a), 0.57 + r() * 1.53, w * sin(a)],
        ],
        j % 3 ? 0x8b9138 : 0xeeb335
      );
    }
  }
  for (let j = 0; j < 3; j++) b.ball(r() * 2, 0, r() * 3, 1.159, r() * 0.79, 0.719, p.choose(layers));
}
function outpost(p, d, x, name) {
  const b = p.at(d, x, 0, x > 0 ? -PI / 2 : PI / 2),
    sign = p.logo(name, '#ffebc3', '#b02016');
  b.box(0, 1.5, 0, 32, 10, 15, 0xedd098);
  b.box(0, 6.49, 0, 35, 1.2, 17, scarlet);
  for (let j = -3; j <= 3; j++) {
    b.box(j * 4.45, 3, 7.58, 3.76, 3.29, 0.25, 0x305362);
    b.box(j * 4.45, 4.63, 8.47, 4.3, 0.34, 2.67, ivory, 0.13);
  }
  b.box(0, 9.32, 0, 16, 4, 1.2, sign);
  for (let i = -1; i <= 1; i++) {
    const x = i * 7;
    b.box(x, 1.13, 12.8, 1.29, 2.8, 1.213, scarlet);
    b.box(x, 2.19, 12.8, 1.504, 1.408, 1.41, ivory);
    b.box(x, 2.26, 13.54, 1.34, 0.76, 0.09, iron);
    b.box(x + 1.6, 2.2, 12, 0.29, 6.74, 0.34, iron);
  }
  b.box(0, 5.43, 12.8, 24, 0.49, 6.37, scarlet);
  b.box(0, 5.12, 12.8, 23.96, 0.19, 6.31, ivory);
  b.box(11, 8, 13, 0.47, 17, 0.44, iron);
  b.box(11, 16, 13, 0.5, 3.4, 13.63, sign);
}
function windmill(p, d, x, H) {
  const b = p.at(d, x, 0, x > 0 ? -0.78 : 0.37),
    angle = p.rot,
    phase = p.r() * tau,
    span = H * 0.451;
  const centre = V(0, H, 2.361).applyMatrix4(b.matrix);
  b.tube(V(0, -17, 0), V(0, H, 0), 2.106, ivory, 0.92, 12);
  b.box(0, H, 0, 3.04, 3.078, 5, ivory);
  b.box(0, H - 2, 0, 2.91, 0.61, 2.55, scarlet);
  p.moving(
    d,
    (b) => {
      b.ball(0, 0, 0, 2.2, 2.25, 3, ivory, 1);
      for (let j = 0; j < 3; j++) {
        const a = (tau * j) / 3,
          at = (u, w) => V(u * span * cos(a) - w * sin(a), u * span * sin(a) + w * cos(a), 0);
        b.face([at(0, 0.53), at(0.22, 1.72), at(0.88, 0.47), at(0.88, -0.78), at(0, -0.64)], ivory);
        b.face([at(0.88, 0.47), at(1, 0.28), at(1, -0.38), at(0.88, -0.78)], scarlet);
      }
    },
    (g, t) => {
      g.position.copy(centre);
      g.rotation.set(0, angle, phase + t * 0.732, 'YXZ');
    }
  );
}
function stoneArch(p, d, h) {
  const b = p.at(d),
    r = p.r;
  for (const s of [-1, 1]) {
    b.tube(V(19 * s, -23, 0), V(18 * s, h, 0), 9.38, rust, 6.78, 8);
    for (let k = 0; k < 8; k++) b.ball(18 * s, (k * h) / 8, 0, 7.72, 4.87, 9.21, p.choose(layers), 0, 0.09, r());
  }
  for (let j = -4; j <= 4; j++) {
    const y = h + 5.7 - j * j * 0.41;
    b.ball(j * 4.21, y, 0, 5.612, 6.35 + r() * 1.5, 7.19, p.choose(layers), 1, 0, j * 0.4);
    b.ball(j * 4.21, y + 4.8, 0, 6, 3.42, 6, rust);
  }
}
function mine(p) {
  for (const d of [2170, 2348, 2672]) {
    const b = p.at(d),
      yellow = 0xe78f22;
    for (const s of [-1, 1]) {
      b.box(s * 19, 3, 0, 1.4, 28, 1.44, yellow);
      b.box(s * 19, 12, 0, 6.712, 6, 8, iron);
      b.box(s * 19, 13, 4.11, 5.9, 2, 0.18, p.neon(0xffca62));
    }
    truss(b, V(-46, 16, 0), V(42, 16, 0), 4, yellow, 23, 0.42);
    b.box(0, 15.22, 0, 87, 0.84, 4, iron);
    b.box(-1, 15, 2.111, 9, 2.24, 0.21, p.logo('MINE 04', '#ffc22c'));
    b.tube(V(-27, 1, 12), V(-27, 26, 12), 5.2, iron, 5.183, 12);
    for (let k = 0; k < 5; k++) b.tube(V(-27, 4 + k * 5, 12), V(-27, 4.4 + k * 5, 12), 5.36, yellow, 5.36, 12);
  }
  for (let i = 0; i < 25; i++) {
    const d = 2111 + i * 31;
    if (d > 2420 && d < 2611) continue;
    const b = p.at(d, -16);
    b.box(0, 1.89, 0, 6, 4.34, 9, 0x5f4740);
    for (let k = -1; k <= 1; k++) b.ball(0.1, 4, k * 2.21, 2.968, 1.831, 2.732, basalt);
    for (const z of [-3, 3]) b.tube(V(-3, 0.9, z), V(3, 0.9, z), 1.26, iron);
    b.box(0, 3, 0, 6.211, 0.45, 9.211, sand);
  }
}
function fossil(p, d, s, count) {
  const bone = 0xffe3ac;
  for (let j = 0; j < count; j++) {
    const b = p.at(d + j * 5, s * 18.65),
      h = 5 + 9 * sin((j / count) * PI);
    b.tube(V(0, 1.2, 3.6), V(0, 1, -3.6), 1.59, bone, 1.34, 6);
    for (const k of [-1, 1]) {
      const at = (u) => V(k * (1 + 7 * sin(u * 2.35)), 0.5 + h * u, u * 0.86);
      for (let i = 0; i < 5; i++) b.tube(at(i / 5), at((i + 1) / 5), 0.811 - i * 0.132, bone, 0.68 - i * 0.132, 6);
    }
  }
  const b = p.at(d - 10, s * 19.4);
  b.ball(0, 3, 0, 6, 4.3, 7, bone, 1);
  b.box(0, 1, 6, 5, 1.3, 9, bone);
  b.box(0, 4.72, 6, 6, 2.89, 10, bone, -0.18);
  for (const sign of [-1, 1]) {
    b.ball(3.84 * sign, 4.77, 3.21, 1.767, 1.45, 1.46, basalt, 1);
    for (let j = 0; j < 7; j++) b.tube(V(sign * 2.63, 3.34, 4 + j), V(sign * 2.63, 2, 4 + j), 0.45, bone, 0.016, 6);
  }
}
function observatory(p, d, x, r) {
  const b = p.at(d, x, 0, x > 0 ? -0.54 : 0.7);
  b.tube(V(0, -16, 0), V(0, r, 0), r, ivory, r, 24);
  b.ball(0, r, 0, r * 1.031, r, r * 1.031, ivory, 2);
  b.ring(0, r, 0, r, 0.89, iron, PI / 2);
  b.box(0, r * 1.57, 0, r * 0.38, r, 1.6 * r, iron);
  b.tube(V(0, r * 1.6, 0), V(0, r * 2.21, r * 1.49), r * 0.174, iron, r * 0.185, 16);
  b.tube(V(0, r * 2.2, r * 1.48), V(0, r * 2.27, r * 1.61), r * 0.24, sand, r * 0.24, 16);
}
export function mesa(p) {
  const r = p.r;
  for (let d = -45; d < 4100; d += 9 + r() * 9) {
    const s = r() > 0.5 ? -1 : 1;
    if (p.t.jump(d) < 0.12) plants(p, d, s * (12 + r() * 7));
    if (r() < 0.53 && p.t.jump(d) < 0.12) {
      const b = p.at(d, (-23 - r() * 10) * s);
      b.ball(0, -0.7, 0, 7, 3 + r() * 5, 8, p.choose(layers), 1, 0, r());
    }
  }
  for (let d = 0; d < 4120; d += 63 + r() * 74) {
    const s = r() > 0.5 ? -1 : 1;
    massif(p, d, s * (94 + r() * 82), 37 + r() * 31, 32 + r() * 63);
    if (d > 1160 && d < 2110) for (let j of [-1, 1]) massif(p, d, j * (42 + r() * 6), 25, 27 + r() * 56);
  }
  outpost(p, 29, -28, 'ROAD  66');
  outpost(p, 173, 29, 'DINER');
  outpost(p, 506, -30, 'LAST GAS');
  for (let d = 8; d < 671; d += 41) {
    const b = p.at(d, 11.661);
    b.tube(V(0, -1, 0), V(0, 10, 0), 0.22, basalt);
    b.box(0, 9.4, 0, 4.3, 0.24, 0.26, basalt);
    for (const x of [-1.7, 1.7]) {
      const start = V(x, 9.74, 0).applyMatrix4(p.at(d, 11.661).matrix);
      const next = V(x, 9.74, 0).applyMatrix4(p.at(d + 41, 11.661).matrix);
      b.anchor();
      const centre = start
        .clone()
        .lerp(next, 0.5)
        .add(V(0, -1.76, 0));
      b.tube(start, centre, 0.047, iron, 0.047, 4);
      b.tube(centre, next, 0.047, iron, 0.047, 4);
    }
  }
  for (let i = 0; i < 13; i++) windmill(p, 529 + i * 62, (i % 2 ? 1 : -1) * (41 + r() * 49), 39 + r() * 31);
  // Box the exposed cuts at both ramps and place a turquoise stream well below them.
  for (const { start, end } of p.t.legs.filter((a) => a.kind === 'jump')) {
    const mid = (start + end) / 2,
      span = end - start,
      b = p.at(mid, 0, 0, 0, p.t.height(mid) - 33);
    b.box(0, -0.72, 0, 336, 1.35, span, 0x16718a);
    for (const s of [-1, 1]) {
      for (let k = -7; k <= 7; k++) {
        const h = 26 + r() * (Math.abs(k) <= 1 ? 3.4 : 5),
          z = s * (span * 0.366 + r() * 4);
        b.tube(V(k * 15, -39, z), V(k * 15, h, z), 15.25, rust, 11.88, 7);
        b.tube(V(k * 15, h - 5, z), V(k * 15, h - 3.26, z), 12.59, 0xdf884c, 12.69, 7);
        b.ball(k * 15, h, z, 11.81, 2, 12.54, 0xb96033);
      }
      b.box(0, 29.1, s * span * 0.392, 19, 6, span * 0.24, basalt);
      for (let i = -4; i <= 4; i++) b.box(i * 1.928, 32, s * span * 0.26, 1.39, 1.56, 0.42, sand, 0, 0, 0.49);
    }
  }
  for (const d of [770, 866, 2444, 2573]) for (const s of [-1, 1]) p.banners(d, s * 9.91, 3, scarlet, sand);
  stoneArch(p, 1466, 22);
  stoneArch(p, 1743, 17);
  for (let d = 1280; d < 2040; d += 20 + r() * 16) {
    const s = r() > 0.45 ? 1 : -1,
      b = p.at(d, 22 * s);
    b.ball(0, -1, 0, 10, 11 + r() * 11, 16, p.choose(layers), 1, 0, r() * 0.46);
  }
  mine(p);
  fossil(p, 2931, 1, 12);
  fossil(p, 3126, -1, 18);
  fossil(p, 3381, 1, 10);
  for (let i = 0; i < 8; i++) {
    const centre = frame(p.t, 3050 + i * 92).at((i % 2 ? -1 : 1) * (39 + r() * 102), 19 + r() * 62);
    p.moving(
      3050 + i * 92,
      (b) => {
        const c = [scarlet, 0x00a8ae, 0xffad24][i % 3];
        b.ball(0, 0, 0, 7.4, 9.31, 7.4, c, 2);
        b.tube(V(0, -10, 0), V(0, -4, 0), 1.6, c, 6.5, 12);
        b.tube(V(0, -1, 0), V(0, 1, 0), 7.42, ivory, 7.42, 18);
        b.box(0, -12, 0, 2.63, 1.83, 2.73, basalt);
        for (const x of [-1, 1]) b.box(x, -10, 0, 0.11, 3, 0.17, iron);
      },
      (g, t) => {
        g.position.copy(centre);
        g.position.y += sin(t * 0.42 + i) * 4;
      }
    );
  }
  for (const [d, x, radius] of [
    [3540, -37, 15],
    [3652, 43, 19],
    [3762, -63, 31],
    [3958, 41, 18],
    [4056, -31, 15],
  ])
    observatory(p, d, x, radius);
  for (let d = 3610; d < 4030; d += 32) {
    p.lamp(d, 1);
    p.lamp(d, -1);
  }
  for (const s of [-1, 1]) p.banners(3845, 10 * s, 15, 0xf1a52b, 0x306196);
}
