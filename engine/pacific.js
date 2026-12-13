import { V, PI, tau, cos, sin, frame, Batch, lerp, flare } from './kit.js';
const cream = 0xffedcc,
  navy = 0x1c2a44,
  orange = 0xff7837,
  red = 0xd74024,
  steel = 0x354562,
  wood = 0x854638;
function yacht(p, d, x, size, colour, rigged = true) {
  const b = p.at(d, x, 0, 0.44 + p.r() * 1.31, -6.51),
    L = size;
  if (!p.clear(d, p.pos, L * 0.53)) return;
  for (const s of [-1, 1]) {
    b.face(
      [
        [0, 0.071, -0.36 * L],
        [0.127 * s * L, 0, 0.343 * L],
        [s * 0.16 * L, 0.12 * L, 0.401 * L],
        [0, 0.178 * L, -0.57 * L],
      ],
      cream
    );
    b.face(
      [
        [s * 0.128 * L, 0, 0.343 * L],
        [0, 0.06, -0.36 * L],
        [0.13 * s * L, 0, -0.17 * L],
      ],
      navy
    );
    b.box(0.081 * s * L, 0.093 * L, 0.055 * L, L * 0.151, L * 0.164, L * 0.647, cream);
    b.box(0.081 * s * L, 0.049 * L, 0.055 * L, L * 0.157, L * 0.046, L * 0.654, colour);
    for (let j = -2; j <= 2; j++) b.box(s * 0.155 * L, L * 0.135, j * L * 0.095, 0.128, 0.032 * L, L * 0.061, navy);
  }
  b.box(0, 0.184 * L, 0.084 * L, 0.247 * L, 0.081 * L, 0.366 * L, cream);
  b.box(0, 0.246 * L, 0.11 * L, L * 0.214, L * 0.082, L * 0.27, navy);
  b.box(0, 0.293 * L, 0.094 * L, 0.247 * L, L * 0.027, L * 0.309, cream);
  if (rigged) {
    b.tube(V(0, 0.15 * L, -0.082 * L), V(0, L * 1.31, -0.082 * L), 0.102, steel, 0.059, 7);
    b.face(
      [
        [0, L * 1.268, -0.094 * L],
        [0, 0.329 * L, -0.121 * L],
        [0, 0.211 * L, -0.498 * L],
      ],
      cream
    );
    b.face(
      [
        [0, L * 1.28, -0.048 * L],
        [0, 0.338 * L, 0.013 * L],
        [0, 0.352 * L, 0.471 * L],
      ],
      colour
    );
    b.face(
      [
        [0.056, L * 1.15, 0.034 * L],
        [0.056, 0.792 * L, 0.236 * L],
        [0.056, 0.682 * L, 0.021 * L],
      ],
      cream
    );
    b.tube(V(0, L * 1.269, -0.082 * L), V(0, 0.12 * L, L * 0.374), 0.028, navy, 0.02, 4);
  } else {
    b.box(0, L * 0.345, L * 0.141, L * 0.13, 0.096 * L, 0.19 * L, cream);
    b.tube(V(0, L * 0.369, 0), V(0, L * 0.488, 0), 0.094, steel);
    b.ball(0, L * 0.486, 0, 0.7, 0.56, 0.7, cream, 1);
  }
}
function cableBridge(p) {
  const start = 1384,
    end = 2070,
    points = [start, 1514, 1733, 1952, end];
  for (let k = 1; k < 4; k++) {
    const loc = points[k],
      b = p.at(loc, 0, 0.44);
    for (const side of [-1, 1]) {
      const x = side * 11.84;
      b.box(x, -23, 0, 7, 49, 9, steel);
      b.box(x, 18, 0, 3.751, 95, 5.761, 0xad281c);
      b.box(x, 65.62, 0, 4.345, 0.894, 6.3, red);
      for (const dx of [-1.51, 0, 1.51]) b.box(x + dx, 32, 2.913, 0.341, 65, 0.174, 0xe6532c);
      for (let y = 0; y < 65; y += 3.36) b.box(x, y, 2.938, 3.65, 0.111, 0.127, 0x821b27);
      b.box(x, 66, 0, 1.761, 2.941, 3.45, 0xb11f21);
      b.ball(x, 68, 0, 0.412, 0.746, 0.481, p.neon(0xff5123, 3));
      for (let y of [14, 32, 47, 61]) {
        b.tube(V(x, y - 5, 0), V(x * 0.48, y, 0), 0.956, 0xb73421, 0.967, 5);
      }
    }
    for (const h of [14, 32, 47, 61]) {
      b.box(0, h, 0, 20.338, 2.83, 3.82, red);
      for (let x = -8; x <= 8; x += 1.25) b.box(x, h, 1.94, 0.133, 2.76, 0.218, 0x962422);
      b.box(0, h + 1.382, 2, 20.9, 0.213, 0.297, 0xfc6b2e);
      if (h === 14) for (let x = -6; x < 9; x += 3) b.box(x, h - 1.418, 1, 0.786, 0.271, 1.01, p.neon(0xffe8a9));
    }
  }
  for (let i = 1; i < points.length; i++) {
    for (const s of [-1, 1]) {
      let last;
      const a = points[i - 1],
        end = points[i];
      for (let j = 0; j <= 32; j++) {
        const u = j / 32,
          z = lerp(a, end, u),
          f = frame(p.t, z);
        const height = i === 1 ? 2 + 62 * u * u : i === 4 ? 2 + 62 * (1 - u) ** 2 : 6.9 + 57.1 * (2 * u - 1) ** 2;
        const point = f.at(s * 10.75, height),
          b = p.at(z).anchor();
        if (last) b.tube(last, point, 0.324, 0xb52b24, 0.324, 9);
        b.tube(f.at(s * 9.72, -1), point, 0.079, 0xa4291f, 0.079, 5);
        b.box(point.x, point.y, point.z, 0.692, 0.929, 0.672, 0xec6431);
        last = point;
      }
    }
  }
  for (let d = start; d < end; d += 8) {
    const b = p.at(d, 0, 0.387);
    for (const s of [-1, 1]) {
      b.box(9.513 * s, -0.63, 0, 2.64, 1.29, 8.25, 0x993135);
      b.box(9.513 * s, 0.075, 0, 2.64, 0.216, 8.25, 0x752935);
      b.box(10.374 * s, 0.869, 0, 0.132, 1.66, 0.15, red);
      b.box(10.374 * s, 1.613, 0, 0.118, 0.159, 8.192, red);
    }
  }
}
function lighthouse(p, d, x) {
  const b = p.at(d, x, -5),
    r = p.r;
  for (let i = 0; i < 19; i++) {
    const a = r() * tau;
    b.ball(
      14 * cos(a),
      -4,
      14 * sin(a),
      7 + r() * 7,
      13,
      9 + r() * 5,
      p.choose([0x605662, 0x6c5a54, 0x806159]),
      0,
      0.13,
      a
    );
  }
  b.tube(V(0, -18, 0), V(0, 8, 0), 20, 0x635655, 14, 10);
  b.tube(V(0, 7.9, 0), V(0, 8.4, 0), 14, 0x5e823f, 13, 12);
  for (let i = 0; i < 7; i++) {
    const R = 5.34 - 0.342 * i,
      y = 8 + i * 5;
    b.tube(V(0, y, 0), V(0, y + 5, 0), R, i % 2 === 0 ? cream : red, R - 0.342, 20);
    b.box(0, y + 2, R - 0.18, 1.05, 1.71, 0.15, navy);
  }
  b.tube(V(0, 42, 0), V(0, 44, 0), 3.068, navy, 4.864, 20);
  b.tube(V(0, 44, 0), V(0, 49, 0), 2.86, p.neon(0xffdb7a, 2.5), 2.86, 14);
  for (let i = 0; i < 12; i++) {
    const a = (tau * i) / 12;
    b.box(2.925 * cos(a), 46.576, 2.925 * sin(a), 0.239, 5.493, 0.238, navy);
    b.box(4.521 * cos(a), 44.7, 4.521 * sin(a), 0.186, 1.51, 0.186, navy);
  }
  b.ring(0, 45.5, 0, 4.495, 0.139, navy, PI / 2);
  b.tube(V(0, 49, 0), V(0, 52, 0), 4.17, red, 0.582, 14);
  const glow = flare(p.w.glow, 0xffc368, 29, 29, 0.72);
  glow.position.copy(p.pos).add(V(0, 46.5, 1.937));
  p.w.scene.add(glow);
  p.w.animate.push((t) => (glow.material.opacity = 0.29 + Math.pow(cos(t * 1.48), 8) * 0.685));
}
function ferris(p, d, x) {
  const b = p.at(d, x, 0, -0.53),
    wheel = new Batch(p.w.colorMat),
    radius = 34;
  for (const z of [-2, 2]) {
    for (const side of [-1, 1]) b.tube(V(side * 17, -5, z * 3), V(0, 40, z), 1.05, cream, 0.82, 9);
    wheel.ring(0, 0, z, radius, 0.384, cream, 0, 0, 0, 64);
    wheel.ring(0, 0, z, radius - 2.1, 0.217, p.neon(0xff8057), 0, 0, 0, 64);
  }
  wheel.tube(V(0, 0, -3), V(0, 0, 3), 4.515, red, 4.515, 32);
  for (let i = 0; i < 28; i++) {
    const a = (i * tau) / 28,
      v = V(radius * cos(a), radius * sin(a), 0);
    wheel.tube(V(), v, 0.14, cream, 0.082, 6);
    wheel.tube(v.clone().add(V(0, 0, -2)), v.clone().add(V(0, 0, 2)), 0.242, navy);
    wheel.ball(v.x, v.y, 0, 1.96, 2.04, 2.748, [red, 0xffa020, 0x00bfea, 0xff457e][i % 4], 1);
    wheel.ball(v.x, v.y, 2.364, 0.55, 0.55, 0.452, p.neon(0xffd040));
  }
  const g = wheel.finish(p.w.scene, false);
  g.position.copy(p.pos).add(V(0, 40, 0));
  g.rotation.y = p.rot;
  p.w.animate.push((t, z) => {
    g.rotation.z = t * 0.072;
    g.visible = Math.abs(z - d) < 667;
  });
}
function promenade(p, d, x) {
  const b = p.at(d, x),
    r = p.r;
  b.box(0, -1, 0, 8.6, 2.315, 19.671, 0x944c30);
  for (let i = 0; i < 16; i++) b.box(0, 0.181, i * 1.202 - 9, 8.7, 0.095, 1.118, i % 2 ? 0xdb9660 : 0xd99b70);
  for (let i = 0; i < 3; i++) {
    b.tube(V(3.961, 0.123, i * 6 - 6), V(3.961, 1.452, i * 6 - 6), 0.132, wood, 0.14, 6);
    b.tube(V(3.961, -0.52, i * 6 - 6), V(3.961, -12.413, i * 6 - 6), 0.291, wood, 0.271, 6);
  }
  b.box(3.961, 1.341, 0, 0.129, 0.126, 19.83, cream);
  if (r() > 0.23) {
    const color = p.choose([0xf63e2a, 0xf29b24, 0x1ba9ac, 0xf46f61]);
    b.tube(V(0, 0.1, 0), V(0, 4.223, 0), 0.055, cream);
    for (let k = 0; k < 10; k++) {
      const at = (j) => [2.628 * cos((j * tau) / 10), 3.088, 2.628 * sin((j * tau) / 10)];
      b.face([[0, 4.259, 0], at(k), at(k + 1)], k % 2 ? cream : color);
    }
    b.tube(V(0, 1.089, 0), V(0, 1.213, 0), 1.161, cream, 1.161, 12);
    for (const s of [-1, 1]) {
      b.box(0, 0.68, s * 1.594, 1.15, 0.146, 0.707, color);
      b.box(0, 1.035, s * 1.946, 0.973, 0.85, 0.096, color, s * 0.224);
      for (let k of [-0.36, 0.36]) b.box(k, 0.43, s * 1.594, 0.069, 0.672, 0.062, steel);
    }
  }
}
function villa(p, d, x, high = 3) {
  const b = p.at(d, x, 0, x < 0 ? PI / 2 : -PI / 2),
    colour = p.choose([0xf6c984, 0xfee3bd, 0x52a7ac, 0xe38972]);
  b.box(0, high * 1.6 - 3, 0, 17.81, high * 3.2 + 6, 12.31, colour);
  for (let j = 0; j < high; j++) {
    const y = j * 3.2;
    b.box(0, y + 1.687, 6.223, 16.37, 2.176, 0.135, 0x294558);
    for (let k = -3; k <= 3; k++) {
      b.box(k * 2.359, y + 1.65, 6.342, 0.151, 2.64, 0.152, cream);
      b.box(k * 2.349, y + 0.701, 7.411, 0.068, 1.142, 0.079, cream);
    }
    b.box(0, y + 0.31, 0.54, 18.517, 0.366, 14.017, cream);
    b.box(0, y + 1.196, 7.416, 17.227, 0.099, 0.074, cream);
    for (const s of [-1, 1]) b.box(s * 8.946, y + 1.604, 0, 0.165, 1.674, 9.267, 0x334356);
  }
  b.box(0, high * 3.2 + 0.151, 0, 19.307, 0.45, 14.959, cream);
  b.box(-4, high * 3.2 + 1.459, -2, 6.86, 2.736, 8.761, colour);
  b.tube(V(3, high * 3.2, 0), V(3, high * 3.2 + 5, 0), 0.061, steel);
  b.face(
    [
      [3, high * 3.2 + 3.37, 0],
      [3, high * 3.2 + 5, 0],
      [5.67, high * 3.2 + 4.54, 0],
      [5.45, high * 3.2 + 3.69, 0],
    ],
    red
  );
}
function birds(p, d, x, y) {
  const b = new Batch(p.w.colorMat),
    r = p.r;
  for (let i = 0; i < 11; i++) {
    const w = 0.69 + r(),
      u = (r() - 0.5) * 26,
      v = (r() - 0.5) * 11,
      z = (r() - 0.5) * 22;
    for (const s of [-1, 1])
      b.face(
        [
          [u, v, z + 0.41],
          [u + s * w, v + 0.314, z],
          [u + s * w * 0.34, v + 0.316, z - 0.265],
          [u, v, z - 0.22],
        ],
        navy
      );
  }
  const g = b.finish(p.w.scene, false);
  const f = frame(p.t, d);
  p.w.animate.push((t, z) => {
    g.visible = Math.abs(d - z) < 315;
    g.position.copy(f.at(x + sin(t * 0.144) * 13, y + 2 * cos(t * 0.39), 14 * cos(t * 0.147)));
  });
}
export function coast(p) {
  const r = p.r;
  // The club: occupied terraces and planted verges on the west, piers and dinghies east.
  for (let i = -1; i <= 30; i++) promenade(p, i * 19, 14);
  for (let i = 0; i < 24; i++) {
    const d = i * 25 - 15;
    villa(p, d, -24 - r() * 10, 2 + Math.floor(r() * 4));
    if (i % 4 === 0) p.tower(d, -64, 19 + r() * 20, 28 + r() * 49, i % 3, false);
    if (i % 3 !== 1) p.palm(d, -11.45 - r() * 3, 9 + r() * 7, 1.78 + r());
    if (i % 4 !== 2) p.palm(d + 6, 10.659, 7 + r() * 5, -1.64);
    if (i % 3 === 1)
      yacht(p, d + 3, 38 + r() * 26, 12 + r() * 12, p.choose([0xff5921, 0xffd257, 0xfff8db, 0x2dbcc5]));
    for (let k = 0; k < 12; k++) {
      const b = p.at(d + 2 * k, -13 - r() * 3);
      const y = 1 + r() * 1.8;
      b.ball(0, y * 0.35, 0, 1.83, y * 0.78, 2.48, p.choose([0x28654c, 0x4e8235, 0x365b35, 0x19574a]), 1);
      if (r() > 0.42) b.ball(0.992, y, 0, 0.894, 0.576, 1.321, p.choose([0xf34e84, 0xe3524f, 0xff945b]), 0);
    }
  }
  for (let d of [55, 604, 2190, 3100, 3970]) birds(p, d, 18, 21);
  for (const s of [-1, 1]) p.banners(6, s * 9.467, 7, orange, cream);
  for (let j = 0; j < 18; j++) {
    const d = 620 + j * 39;
    if (j < 8) {
      const b = p.at(d, -32);
      b.box(0, 3.612, 0, 23, 11, 34, p.choose([0xe1bf9b, 0x767882, 0xb8533e]));
      b.box(0, 9, 0, 24, 0.77, 35, navy);
      b.box(11.75, 5.4, 0, 0.44, 4.8, 27, steel);
      for (let k = -3; k <= 3; k++) b.box(11.74, 4.6, k * 4, 0.48, 7.173, 0.17, cream);
    } else p.tower(d, -48 - r() * 30, 18 + r() * 22, 29 + r() * 50, j % 4);
    if (j % 2 === 0) yacht(p, d, 47 + r() * 32, 23 + r() * 23, 0x1a879a, j % 4 === 0);
    if (j % 4 === 0) crane(p, d, -17, -1);
    if (j % 3 === 1) p.palm(d, 10.85, 9, -1.47);
    p.lamp(d, -1);
  }
  for (let j = 0; j < 14; j++) p.tower(490 + j * 22, -89 - r() * 45, 16 + r() * 15, 53 + r() * 87, j % 4);
  cableBridge(p);
  for (let i = 0; i < 7; i++) {
    yacht(
      p,
      1410 + i * 109,
      (i % 2 ? 1 : -1) * (78 + r() * 106),
      22 + r() * 27,
      [0xffd05b, 0xff4531, cream][i % 3],
      i % 3 !== 0
    );
  }
  for (let i = 0; i < 20; i++) p.tower(1570 + i * 28, -193 - r() * 61, 27 + r() * 23, 41 + r() * 85, i % 4);
  lighthouse(p, 2219, 49);
  lighthouseIsland(p);
  for (let d = 2085; d < 2825; d += 11 + r() * 8) {
    const x = -19 - r() * 8,
      b = p.at(d, x),
      h = r() * 18 + 7;
    b.ball(0, 0.1, 0, 8, h, 11, 0x7d6559, 1, 0, r());
    b.ball(0, h * 0.72, 0, 8, h * 0.395, 8, 0x36714a);
    if (r() > 0.42) p.palm(d, -11.6, 11 + r() * 8, r() * 1.4);
    if (r() > 0.75) p.maple(d, -13.75, 7.8, [0x3e7738, 0x285938, 0x507c42]);
    if (r() < 0.38) {
      const a = p.at(d, 23, 0, 0, -6);
      a.ball(0, 0, 0, 8.65, 7 + r() * 4, 9.1, 0x886952, 1, 0.3);
    }
  }
  for (let i = 0; i < 32; i++) {
    const d = 2862 + i * 23;
    p.tower(d, -26 - r() * 31, 18 + r() * 18, 25 + r() * 74, i % 4);
    if (i % 2 === 0) p.lamp(d, -1);
    if (i < 14) p.tower(d, 31 + r() * 22, 17 + r() * 17, 20 + r() * 53, (i + 2) % 4);
    else {
      if (i % 3 !== 0) p.palm(d, 11.67, 10 + r() * 6, -1);
      if (i % 4 === 1) yacht(p, d + 5, 49, 24, cream, true);
    }
    if (i % 3 === 0) p.banners(d, -10.152, 3, 0x19cfca, 0xff5e36);
  }
  shoreline(p);
  // Streamers descend beside the finish arch, outside the driving line.
  for (const s of [-1, 1])
    for (let j = 0; j < 4; j++) {
      const f = frame(p.t, 4050 + j * 9);
      p.moving(
        4050,
        (b) => {
          for (let k = 0; k < 56; k++) {
            const x = s * (8 + r() * 13),
              y = r() * 8,
              z = r() * 30;
            b.box(x, y, z, 0.18, 0.47, 0.035, p.choose([0xff2929, 0xffc616, 0x00bed3, cream]), r(), r(), r() * PI);
          }
        },
        (g, t) => g.position.copy(f.at(s * sin(t * 2 + j) * 1.66, 17 - ((t * 4 + 5 * j) % 20), 0)),
        245
      );
    }
  ferris(p, 3810, 62);
  for (let d = 3574; d < 4206; d += 24) {
    for (let s of [-1, 1]) {
      const b = p.at(d, 17 * s);
      const color = p.choose([0xff5547, 0xffb42e, 0x21b5cd, 0x39ba86]);
      for (let k of [-1, 1]) for (let l of [-1, 1]) b.box(k * 4.7, 2, l * 4.7, 0.14, 6.4, 0.14, cream);
      b.tube(V(0, 4.77, 0), V(0, 8, 0), 7.35, color, 0.65, 4);
      b.box(0, 4.643, 0, 10.227, 0.453, 10.019, cream);
      for (let j = 0; j < 27; j++) {
        const x = r() * 7 - 3.5,
          z = r() * 7 - 3.5;
        b.box(x, 0.991, z, 0.472, 1.354, 0.426, p.choose([red, steel, cream, orange, 0x007c84]));
        b.ball(x, 1.856, z, 0.25, 0.28, 0.249, 0xd69261);
      }
    }
  }
  for (let s of [-1, 1]) p.banners(3900, s * 9.52, 26, red, 0xffcf27);
  for (let d = 3732; d < 4030; d += 49) {
    const b = p.at(d, 0, 0);
    for (let s of [-1, 1]) b.box(10.2 * s, 4.18, 0, 0.173, 9, 0.2, steel);
    for (let j = -9; j <= 9; j++) {
      const y = 7.2 + j * j * 0.016;
      b.tube(V(j - 0.523, y - 0.032, 0), V(j + 0.523, y + 0.032, 0), 0.023, steel);
      b.face(
        [
          [j - 0.471, y, 0],
          [j + 0.471, y, 0],
          [j, y - 0.973, 0],
        ],
        p.choose([red, cream, 0xffd837, 0x25c9cd])
      );
    }
  }
}
function lighthouseIsland(p) {
  const b = p.at(2641, 152, 0, 0.62, -7);
  b.ball(0, 0, 0, 49, 22, 43, 0x655561, 1);
  b.ball(0, 12, 0, 33, 13, 23, 0x416845, 1);
  b.tube(V(0, 16, 0), V(0, 53, 0), 6, cream, 4, 12);
  b.box(0, 55, 0, 10, 5, 10, red);
}
export function crane(p, d, x, s) {
  const b = p.at(d, x),
    colour = p.id === 2 ? 0xf07c25 : 0xf29133;
  for (let j of [-1, 1]) {
    b.box(j * 3.117, 11, 0, 1.176, 29, 1, colour);
    b.tube(V(j * 3.117, 22, 0), V(0, 36, 0), 0.713, colour);
    b.tube(V(s * 19, 23, 0), V(0, 35, 0), 0.094, steel);
    b.tube(V(-s * 9, 23, 0), V(0, 35, 0), 0.118, steel);
    b.tube(V(0, 33, 0), V(-s * 9, 24, 0), 0.138, steel);
    b.box(s * 16, 16, j, 0.067, 14, 0.067, steel);
  }
  b.box(5 * s, 23, 0, 31, 1.56, 2.352, colour);
  b.box(-5 * s, 24.638, 0, 5.322, 4.09, 3.85, navy);
  b.box(s * 16, 9, 0, 6.441, 2.837, 2.66, p.choose([0x245675, 0xc64523, 0x217769]));
}

// Short quays, a headland path and the beach below the business district.
function shoreline(p) {
  const r = p.r;
  for (let i = 0; i < 8; i++) {
    const d = 645 + 84 * i,
      b = p.at(d, 19);
    b.box(0, -2.5, 0, 20, 5, 31, 0x8b8984);
    for (let k = 0; k < 3; k++) {
      b.box(1, 0.224, k * 9 - 9, 13, 0.51, 5.6, wood);
      for (const x of [-5, 5]) b.tube(V(x, -12, k * 9 - 9), V(x, 1, k * 9 - 9), 0.29, steel);
    }
    for (let j = 0; j <= 5; j++) {
      const x = -2 + j * 1.85;
      b.box(x, 1.83, -8, 1.61, 2.89, 2.51, j % 2 ? 0xf09736 : 0x247595);
      b.box(x, 2, -6.67, 1.13, 0.6, 0.08, cream);
    }
    if (i % 2 === 0) b.box(0.13, 5, 6, 7, 1.75, 0.25, p.logo('PIER 0' + (i + 1), '#ffe6bd'));
    b.box(-2.7, 2.3, 6, 0.165, 5, 0.15, navy);
    b.box(2.7, 2.3, 6, 0.165, 5, 0.15, navy);
  }
  for (let d = 2095; d < 2810; d += 8) {
    const b = p.at(d, 12, 0.38);
    b.box(0, -0.24, 0, 6.283, 0.52, 8.53, wood);
    for (const z of [-3.7, 0, 3.7]) b.box(2.75, 0.41, z, 0.177, 2, 0.177, cream);
    b.box(2.75, 1.375, 0, 0.194, 0.19, 8.31, cream);
    const x = 4 + r() * 5;
    b.ball(x, -1.91, 1, 2.47, 1.6 + r() * 2.7, 5.75, 0x745e53, 1);
    for (let k = 0; k < 4; k++)
      b.ball(
        x - 1.08 + r() * 1.6,
        0.12,
        k * 2 - 3.15,
        1.186,
        0.986 + r(),
        1.62,
        p.choose([0x426a3b, 0x517833, 0x93933c])
      );
    if (r() < 0.19) p.palm(d, 17, 8 + r() * 5, -1.6);
  }
  for (let i = 0; i < 12; i++) {
    const d = 2865 + i * 53;
    p.palm(d, -11.6, 9 + r() * 8, 1.7);
    const b = p.at(d, -15.2, 0, 0.04);
    b.box(0, 0.88, 0, 4.4, 2, 21, 0x364b51);
    for (let j = 0; j < 8; j++) b.ball(0, 1.96, j * 2.42 - 8, 1.96, 0.76, 1.82, j % 3 ? 0x399662 : 0xe63755);
    if (i >= 6) promenade(p, d, 14.2);
  }
  // A slow-moving airship tracks the waterfront, never the player's heading.
  const f = frame(p.t, 3224);
  const blimp = p.moving(
    3224,
    (b) => {
      b.ball(0, 0, 0, 22, 7, 7, cream, 2);
      b.ball(9, 0, 0, 12, 6.72, 6.7, orange, 2);
      b.box(0, -7, 0, 9, 3, 4, steel);
      b.box(-19, 0, 0, 6, 17, 1, red, 0, 0, 0.37);
      b.box(0, 0, 6.95, 15, 3.8, 0.06, p.logo('BAY AIR', '#ffedce', '#c4322c'));
    },
    (g, t) => g.position.copy(f.at(46 + sin(t * 0.083) * 48, 34 + sin(t * 0.42), 0))
  );
  blimp.rotation.y = -f.dir + 0.43;
}
