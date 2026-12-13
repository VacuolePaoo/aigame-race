// The workshop is rendered with the game's own WebGL materials. Every component
// has a separate solid model. Traversing the list never downloads external assets.
import { T, V, Batch, standard, cos, sin, PI, tau } from './kit.js';

export function component(id, level, electric = false) {
  const steel = standard(0xa8bac9, 0.82, 0.29),
    polish = standard(0xe7f4ff, 0.94, 0.16),
    dark = standard(0x283443, 0.68, 0.37),
    gold = standard(0xffac36, 0.74, 0.23),
    rubber = standard(0x151b24, 0.14, 0.6),
    copper = standard(0xc96931, 0.64, 0.26),
    paint = standard([0xde4425, 0x00a3c8, 0xff9d15][level], 0.47, 0.24);
  const b = new Batch(steel),
    L = level;
  function tube(a, c, r, m = steel, top = r, n = 32) {
    b.tube(V(...a), V(...c), r, m, top, n);
  }
  const disc = (x, y, z, r, depth, m, n = 48) => tube([x, y, z - depth / 2], [x, y, z + depth / 2], r, m, r, n);
  const pipe = (pts, r, m = polish) => {
    const curve = new T.CatmullRomCurve3(pts.map((a) => V(...a)));
    const g = new T.TubeGeometry(curve, pts.length * 8, r, 12, false);
    b.add(g, 0, 0, 0, 1, 1, 1, m);
    g.dispose();
  };
  function circular(n, fn) {
    for (let i = 0; i < n; i++) {
      const a = (i * tau) / n;
      fn(cos(a), sin(a), a, i);
    }
  }
  function bolts(x, y, z, r, n = 6, size = 0.06) {
    circular(n, (c, s) => {
      disc(x + c * r, y + s * r, z, size, 0.083, polish, 6);
      disc(x + c * r, y + s * r, z + 0.044, size * 0.48, 0.012, dark, 6);
    });
  }
  function gear(x, y, z, r, teeth, m) {
    disc(x, y, z, r, 0.29, m);
    disc(x, y, z + 0.153, r * 0.78, 0.029, dark);
    disc(x, y, z + 0.181, r * 0.64, 0.065, m);
    b.ring(x, y, z + 0.219, r * 0.51, 0.018, polish);
    disc(x, y, z + 0.2, r * 0.28, 0.16, polish);
    disc(x, y, z + 0.29, r * 0.18, 0.051, dark);
    circular(teeth, (c, s, a) => b.box(x + r * c, y + r * s, z, 0.168, (r * 3.31) / teeth, 0.27, m, 0, 0.14, a));
    bolts(x, y, z + 0.216, r * 0.435, 6, r * 0.051);
  }
  function coil(x, h, r, turns, m, width) {
    const pts = Array.from({ length: turns * 24 + 1 }, (_, k) => {
      const a = (k * tau) / 24;
      return [x + r * cos(a), h * (k / (turns * 24) - 0.5), r * sin(a)];
    });
    const path = new T.CatmullRomCurve3(pts.map((p) => V(...p)));
    const g = new T.TubeGeometry(path, turns * 36, width, 10, false);
    b.add(g, 0, 0, 0, 1, 1, 1, m);
    g.dispose();
  }
  function strut(x) {
    tube([x, -1.63, 0], [x, -0.03, 0], 0.271, dark);
    tube([x, -0.19, 0], [x, 1.51, 0], 0.122, polish);
    for (let j = 0; j < 9; j++) b.ring(x, -0.91 + j * 0.066, 0, 0.269, 0.018, polish, PI / 2);
    for (const s of [-1, 1]) {
      tube([x, s * 1.037, 0], [x, s * 1.176, 0], 0.568, dark);
      tube([x, s * 1.18, 0], [x, s * 1.242, 0], 0.54, gold);
      tube([x, s * 1.31, 0], [x, s * 1.63, 0], 0.236, steel);
      b.ring(x, 1.77 * s, 0, 0.212, 0.098, steel);
      b.ring(x, 1.77 * s, 0.055, 0.142, 0.05, rubber);
    }
    coil(x, 2.11, 0.462, 6 + L, paint, 0.078);
    if (L > 0) for (const s of [-1, 1]) tube([x + s * 0.58, -1.09, 0], [x + s * 0.58, -0.64, 0], 0.071, gold);
    if (L === 2) {
      tube([x + 0.94, -1, 0.04], [x + 0.94, 0.42, 0.04], 0.236, steel);
      tube([x + 0.94, -0.78, 0.04], [x + 0.94, 0.27, 0.04], 0.251, paint);
      pipe(
        [
          [x + 0.94, 0.42, 0],
          [x + 0.97, 0.77, 0],
          [x + 0.68, 1.35, 0],
          [x, 1.34, 0],
        ],
        0.061,
        dark
      );
      for (const y of [-0.78, 0.23]) b.ring(x + 0.94, y, 0.04, 0.252, 0.048, polish, PI / 2);
    }
  }
  function wheel() {
    const n = [5, 6, 10][L];
    for (const s of [-1, 1]) {
      b.ring(0, 0, 0.46 * s, 1.25, 0.067, polish);
      b.ring(0, 0, 0.39 * s, 1.19, 0.08, steel);
    }
    for (let i = 0; i < 13; i++) b.ring(0, 0, -0.36 + i * 0.06, 1.24, 0.064, dark);
    disc(0, 0, 0.28, 0.368, 0.42, dark);
    disc(0, 0, 0.51, 0.175, 0.08, paint);
    bolts(0, 0, 0.51, 0.267, 5);
    circular(n, (c, s, a) => {
      tube(
        [c * 0.28, s * 0.28, 0.31],
        [cos(a + 0.2) * 1.22, sin(a + 0.2) * 1.22, 0.37],
        L === 2 ? 0.057 : 0.11,
        steel,
        0.072,
        6
      );
      tube([c * 0.31, s * 0.31, 0.43], [cos(a - 0.08) * 1.22, sin(a - 0.08) * 1.22, 0.46], 0.082, polish, 0.049, 6);
    });
    circular(32, (c, s) => disc(c * 1.214, s * 1.214, 0.469, 0.024, 0.049, gold, 6));
  }
  function cell(x, y, z, k) {
    tube([x, y - 0.73, z], [x, y + 0.73, z], 0.165, k);
    tube([x, y + 0.73, z], [x, y + 0.83, z], 0.11, polish);
    b.ring(x, y + 0.62, z, 0.161, 0.026, dark, PI / 2);
    b.ring(x, y - 0.62, z, 0.161, 0.026, dark, PI / 2);
  }
  function motor() {
    disc(0, 0, 0, 1.12, 1.76, steel);
    for (let j = -6; j <= 6; j++) b.ring(0, 0, j * 0.125, 1.113, 0.045, dark);
    for (const z of [-0.86, 0.86]) b.ring(0, 0, z, 1.139, 0.102, paint);
    disc(0, 0, 0.941, 0.982, 0.12, dark);
    bolts(0, 0, 0.952, 1.122, 12);
    disc(0, 0, 1, 0.51, 0.15, steel);
    circular(12 + 4 * L, (c, s, a) =>
      b.round(0.721 * c, 0.721 * s, 1.06, 0.321, 0.181, 0.161, 0.062, copper, 0, 0, a)
    );
    disc(0, 0, 1.34, 0.224, 0.81, polish);
    b.box(0, 1.24, 0, 1.1, 0.37, 0.79, dark);
    for (let i = -1; i <= 1; i++)
      pipe(
        [
          [i * 0.29, 1.4, 0],
          [i * 0.29, 1.69, 0],
          [i * 0.29, 1.59, -0.64],
          [i * 0.29, 1.07, -0.97],
        ],
        0.085,
        paint
      );
  }
  switch (id) {
    case 'engine': {
      if (electric) {
        motor();
        break;
      }
      b.round(0, 0, 0, 2.821, 1.651, 1.562, 0.17, steel);
      b.round(0, -0.92, 0, 2.404, 0.56, 1.29, 0.14, dark);
      const n = 4 + L;
      for (const s of [-1, 1]) {
        b.round(0, 0.866, s * 0.477, 3.067, 0.565, 0.787, 0.121, paint);
        b.round(0, 1.115, s * 0.469, 2.891, 0.143, 0.51, 0.049, dark);
        for (let i = 0; i < n; i++) {
          const x = ((i - (n - 1) / 2) * 2.49) / (n - 1);
          b.box(x, 1.191, 0.47 * s, 0.119, 0.093, 0.481, polish);
          disc(x, 0.484, s * 0.817, 0.078, 0.15, gold, 6);
          pipe(
            [
              [x, 0.38, 0.76 * s],
              [x, 0.31, 1.164 * s],
              [x, -0.22, 1.336 * s],
              [x * 0.6, -0.55, 1.333 * s],
              [0.803 + x * 0.27, -0.831, 1.133 * s],
            ],
            0.106,
            polish
          );
        }
        for (let i = 0; i < 5; i++) b.box(0, -0.71 + 0.13 * i, 0.81 * s, 2.75, 0.041, 0.087, dark);
        tube([-0.51, -0.82, s * 1.143], [1.67, -0.82, s * 1.143], 0.244, dark);
        b.ring(1.672, -0.82, s * 1.143, 0.248, 0.048, polish, 0, PI / 2);
      }
      for (const [y, z, r] of [
        [-0.46, 0, 0.54],
        [0.461, 0.395, 0.346],
        [0.461, -0.395, 0.346],
      ]) {
        tube([1.391, y, z], [1.73, y, z], r, rubber);
        b.ring(1.74, y, z, r * 0.86, 0.045, polish, 0, PI / 2);
        tube([1.71, y, z], [1.82, y, z], 0.129, gold, 0.13, 6);
      }
      break;
    }
    case 'boost': {
      if (electric) {
        b.round(0, 0, 0, 3.29, 1.5, 2, 0.157, steel);
        for (let i = 0; i < 16 + L * 3; i++)
          b.box(-1.476 + (i * 2.91) / (15 + L * 3), 0.811, 0, 0.081, 0.31, 1.84, dark);
        for (let i = -1; i <= 1; i++) {
          disc(i * 0.86, 0, 1.11, 0.343, 0.299, paint, 8);
          disc(i * 0.86, 0, 1.26, 0.211, 0.131, copper);
        }
        break;
      }
      const R = 1 + L * 0.097;
      disc(0, 0, 0, 1.08, 0.97, dark);
      b.ring(0, 0, 0.371, R, 0.369, steel);
      disc(0, 0, 0.528, 0.793, 0.34, polish);
      disc(0, 0, 0.743, 0.643, 0.12, rubber);
      b.ring(0, 0, 0.849, 0.671, 0.084, polish);
      circular(10 + L * 2, (c, s, a) =>
        b.box(c * 0.389, s * 0.389, 0.863, 0.533, 0.063, 0.257, steel, 0.51, 0, a + 0.21)
      );
      disc(0, 0, 0.87, 0.149, 0.23, gold, 8);
      tube([0.13, R, 0.32], [1.75, R, 0.32], 0.377, steel, 0.418);
      b.ring(1.74, R, 0.32, 0.414, 0.063, paint, 0, PI / 2);
      tube([1.749, R, 0.32], [1.757, R, 0.32], 0.342, rubber);
      disc(0, 0, -0.87, 0.394, 1.71, paint);
      b.ring(0, 0, -1.131, 0.813, 0.307, copper);
      bolts(0, 0, 0.729, 1.04, 9);
      break;
    }
    case 'cooling': {
      b.box(0, 0, 0, 3.29, 2.12, 0.352, dark);
      for (let i = 0; i < 29 + L * 7; i++) b.box(0, -1 + (2 * i) / (28 + L * 7), 0, 3.15, 0.026, 0.441, steel);
      for (let i = -10; i <= 10; i++) b.box(i * 0.137, 0, 0, 0.012, 2.06, 0.466, polish);
      for (const s of [-1, 1]) {
        b.round(1.652 * s, 0, 0, 0.3, 2.36, 0.58 + L * 0.092, 0.12, steel);
        b.box(0, s * 1.088, 0, 3.61, 0.136, 0.597, polish);
        disc(s * 1.65, s * 0.761, 0.29, 0.134, 0.629, paint);
        disc(s * 1.65, s * 0.761, 0.604, 0.103, 0.034, dark);
      }
      for (const x of L === 0 ? [0] : [-0.76, 0.76]) {
        b.ring(x, 0, 0.312, 0.664, 0.061, dark);
        disc(x, 0, 0.361, 0.169, 0.169, paint);
        circular(7 + L, (c, s, a) =>
          b.round(x + c * 0.36, s * 0.36, 0.328, 0.52, 0.154, 0.065, 0.027, dark, 0.32, 0, a + 0.275)
        );
      }
      break;
    }
    case 'exhaust': {
      if (electric) {
        b.round(0, -0.79, 0, 3.5, 0.31, 2.3, 0.07, dark);
        for (let i = -4; i <= 4; i++)
          for (let j = -2; j <= 2; j++) cell(i * 0.36, 0, j * 0.38, i % 2 ? steel : paint);
        for (let i = 0; i < L + 1; i++) b.box((i - L / 2) * 1.31, 0.88, 0, 0.11, 0.09, 2.18, copper);
        break;
      }
      for (let i = 0; i < 2 + L; i++) {
        const z = (i - (1 + L) / 2) * 0.57;
        pipe(
          [
            [-2, 0.72, z],
            [-1.26, 0.71, z],
            [-0.97, 0, z],
            [0, -0.25, z],
            [2, -0.25, z],
          ],
          0.174,
          polish
        );
        tube([-0.29, -0.25, z], [1.04, -0.25, z], 0.282, steel);
        tube([1.23, -0.25, z], [2.16, -0.25, z], 0.237, L === 2 ? paint : dark, 0.275);
        tube([2.151, -0.25, z], [2.181, -0.25, z], 0.242, rubber);
        for (const x of [-0.19, 0.96, 1.29, 2.17]) b.ring(x, -0.25, z, 0.264, 0.039, polish, 0, PI / 2);
      }
      break;
    }
    case 'nitro': {
      for (const x of L === 1 ? [-0.65, 0.65] : [0]) {
        const r = L === 1 ? 0.54 : 0.7;
        tube([x, -1.08, 0], [x, 0.91, 0], r, paint);
        for (let y of [-1.06, 0.91]) b.ball(x, y, 0, r, 0.34, r, paint, 2);
        for (let y of [-0.82, 0.62]) tube([x, y, 0], [x, y + 0.143, 0], r + 0.042, polish);
        tube([x, 1.176, 0], [x, 1.711, 0], 0.191, gold, 0.19, 8);
        b.ring(x, 1.73, 0, 0.24, 0.052, L === 2 ? paint : dark, PI / 2);
        disc(x, 1.436, 0.245, 0.211, 0.18, polish);
        disc(x, 1.436, 0.34, 0.172, 0.013, rubber);
        b.box(x, 1.472, 0.355, 0.022, 0.142, 0.026, paint, 0, 0, -0.63);
        for (let j = 0; j < 3 + L; j++)
          b.box(x - 0.29 + j * 0.16, -0.11, r, 0.097, 0.51, 0.048, polish, 0, 0, -0.43);
      }
      break;
    }
    case 'gear': {
      for (const s of [-1, 1]) tube([-2.05, 0.56 * s, 0], [2.05, 0.56 * s, 0], 0.142, polish);
      for (let i = 0; i < 6; i++) {
        const x = (i - 2.5) * 0.564;
        b.anchor(V(x, 0, 0), PI / 2);
        const r = 0.286 + i * (0.087 + L * 0.004);
        gear(0, 0.56, 0, r, 14 + 2 * i, i % 2 ? steel : paint);
        gear(0, -0.56, 0, 1.02 - r, 24 - i * 2, gold);
      }
      break;
    }
    case 'clutch': {
      gear(0, 0, -0.55, 1.381, 41, dark);
      for (let i = 0; i <= L; i++) disc(0, 0, -0.27 + i * 0.15, 1.26, 0.121, i % 2 ? steel : copper);
      disc(0, 0, 0.23, 1.213, 0.36, paint);
      b.ring(0, 0, 0.41, 1.112, 0.082, polish);
      disc(0, 0, 0.417, 0.88, 0.02, rubber);
      circular(16, (c, s, a) => b.box(c * 0.55, s * 0.55, 0.487, 0.59, 0.124, 0.07, steel, 0.06, 0.12, a));
      bolts(0, 0, 0.44, 0.976, 9);
      break;
    }
    case 'diff': {
      gear(0, 0, 0, 1.167, 34, steel);
      disc(0, 0, 0.58, 0.73, 0.85, dark);
      disc(0, 0, 1.061, 0.75, 0.17, paint);
      bolts(0, 0, 1.18, 0.604, 8);
      disc(0, 0, 0.66, 0.231, 2.79, polish);
      for (let i = 0; i < 4 + L; i++) b.ring(0, 0, 0.3 + i * 0.113, 0.732, 0.032, gold);
      b.anchor(V(1.61, 0, 0.34), PI / 2);
      gear(0, 0, 0, 0.577, 16, copper);
      disc(0, 0, 0.78, 0.17, 1.33, steel);
      break;
    }
    case 'drive': {
      for (const s of [-1, 1]) {
        const z = 1.19 * s;
        tube([-1.86, 0, z], [1.86, 0, z], 0.123, polish);
        for (const j of [-1, 1]) {
          tube([1.48 * j, 0, z], [1.85 * j, 0, z], 0.431, dark);
          b.ring(j * 1.867, 0, z, 0.342, 0.072, steel, 0, PI / 2);
        }
        if (L === 1 || s === (L === 0 ? 1 : -1)) {
          b.ball(0, 0, z, 0.622, 0.49, 0.545, paint, 2);
          for (let i = -2; i <= 2; i++) b.ring(0, 0, z + 0.092 * i, 0.534, 0.047, steel);
        }
      }
      disc(0, 0, L === 2 ? -0.87 : 0, 0.148, L === 2 ? 0.77 : 2.56, polish);
      disc(0, 0, -0.74, 0.381, 0.85, dark);
      break;
    }
    case 'rack': {
      tube([-1.285, 0, 0], [1.285, 0, 0], 0.23, steel, 0.23, 28);
      tube([-0.92, 0, 0], [0.92, 0, 0], 0.251, paint);
      for (const s of [-1, 1]) {
        tube([s * 1.18, 0, 0], [s * 2.23, 0, 0.06], 0.109, polish);
        for (let j = 0; j < 7 + L; j++)
          b.ring(s * (1.18 + 0.071 * j), 0, 0, 0.245 - j * 0.012, 0.063, rubber, 0, PI / 2);
        b.ring(s * 2.317, 0, 0.07, 0.15, 0.074, steel, PI / 2);
        tube([s * 2.317, -0.16, 0.07], [s * 2.317, 0.22, 0.07], 0.079, gold);
      }
      tube([0.42, 0, 0], [0.51, 0.639, -0.16], 0.289, dark);
      tube([0.51, 0.639, -0.16], [0.62, 1.095, -0.27], 0.122, polish);
      for (let j = 0; j < 2 + L; j++) b.ring(0.51, 0.59 - j * 0.086, -0.15, 0.28, 0.034, gold, PI / 2);
      pipe(
        [
          [-0.88, 0.21, 0],
          [-0.76, 0.44, 0],
          [0.223, 0.44, 0],
          [0.39, 0.31, 0],
        ],
        0.046,
        copper
      );
      break;
    }
    case 'rim':
      wheel();
      break;
    case 'tire': {
      const width = 0.453 + L * 0.043;
      for (let i = -3; i <= 3; i++) b.ring(0, 0, i * 0.095, 1.214, 0.286, rubber, 0, 0, 0, 68);
      for (const s of [-1, 1]) b.ring(0, 0, s * 0.49, 1.212, 0.018, paint, 0, 0, 0, 64);
      circular(L === 2 ? 28 : 48, (c, s, a) => {
        for (let j = -1; j <= 1; j++)
          b.box(
            c * 1.498,
            s * 1.498,
            0.286 * j,
            L === 2 ? 0.123 : 0.03,
            L === 2 ? 0.25 : 0.159,
            width * 0.59,
            dark,
            j * 0.241,
            0,
            a
          );
      });
      break;
    }
    case 'brake': {
      disc(0, 0, 0, 1.461, 0.198, steel);
      b.ring(0, 0, 0.099, 1.389, 0.025, polish);
      disc(0, 0, 0.137, 0.69, 0.261, dark);
      bolts(0, 0, 0.25, 0.48, 6, 0.086);
      disc(0, 0, 0.237, 0.284, 0.16, polish);
      disc(0, 0, 0.361, 0.186, 0.12, rubber);
      circular(24, (c, s, a) => {
        for (let j = 0; j < 4; j++) {
          const u = a + j * 0.055,
            r = 0.81 + j * 0.156;
          disc(r * cos(u), r * sin(u), 0.107, 0.032, 0.02, rubber, 8);
        }
      });
      b.round(-1.19, 0.11, 0, 0.727, 1.747, 0.79, 0.21, paint);
      for (let j = 0; j < 2 + L; j++) disc(-1.154, 0.106 + (j - (1 + L) / 2) * 0.329, 0.397, 0.135, 0.137, polish);
      break;
    }
    case 'spring': {
      for (const x of [-0.8, 0.8]) {
        const h = [2.45, 2.03, 2.94][L];
        coil(x, h, 0.539, 6 + L, paint, 0.089);
        for (let s of [-1, 1]) tube([x, s * h * 0.5, 0], [x, s * (h * 0.5 + 0.152), 0], 0.689, dark);
      }
      break;
    }
    case 'damper':
      strut(0);
      break;
    case 'bar': {
      for (const s of [-1, 1]) {
        pipe(
          [
            [-2, 0, s * 1.24],
            [-1.7, 0, s * 0.47],
            [-1.39, 0, s * 0.26],
            [1.39, 0, s * 0.26],
            [1.7, 0, s * 0.47],
            [2, 0, s * 1.24],
          ],
          0.096 + 0.018 * L,
          paint
        );
        for (const j of [-1, 1]) {
          b.round(j, 0.01, s * 0.259, 0.41, 0.37, 0.38, 0.079, dark);
          tube([j * 2, 0, s * 1.24], [j * 2, 0.75, s * 1.24], 0.068, polish);
          b.ring(j * 2, 0.78, s * 1.24, 0.112, 0.059, gold);
        }
      }
      break;
    }
    case 'front': {
      b.round(0, 0, 0, 4, 0.173, 1.52, 0.08, dark);
      b.round(0, -0.019, 0.72, 3.98, 0.133, 0.175, 0.04, paint);
      for (let s of [-1, 1]) {
        b.box(1.917 * s, 0.249, 0.1, 0.121, 0.528, 1.2, steel);
        tube([s * 1.3, 0.09, 0.54], [s * 1.17, 0.771, -0.37], 0.039, polish);
        for (let i = 0; i <= L; i++) b.box(1.68 * s, 0.22 + i * 0.198, 0.05, 0.58, 0.063, 0.972, paint, 0.216);
      }
      break;
    }
    case 'wing': {
      for (const s of [-1, 1]) {
        b.box(1.94 * s, 0.43, 0, 0.103, 0.757, 1.49, dark, 0.15);
        b.box(1.01 * s, -0.35, 0, 0.111, 1.411, 0.394, steel, 0.232);
        b.box(1.01 * s, -1.05, -0.193, 0.42, 0.138, 0.689, dark);
      }
      for (let i = 0; i <= L; i++) {
        b.round(0, 0.22 + i * 0.266, i * 0.32, 3.901, 0.136, 0.923, 0.061, dark, -0.18 - i * 0.056);
        b.box(0, 0.306 + i * 0.27, 0.446 + i * 0.32, 3.87, 0.061, 0.089, paint);
      }
      break;
    }
    case 'frame': {
      for (let s of [-1, 1]) {
        const a = [
          [1.43 * s, -0.79, 1.31],
          [1.33 * s, 1.13, 0.81],
          [1.24 * s, 1.243, 0.448],
          [1.211 * s, 1.16, -0.783],
          [1.41 * s, -0.659, -1.932],
        ];
        pipe(a, 0.086, paint);
        tube(a[0], a.at(-1), 0.104, polish);
        for (const k of [0, 2, 3, 4]) if (s > 0) tube(a[k], [-a[k][0], a[k][1], a[k][2]], 0.073, steel);
        if (L !== 1) tube(a[1], a[4], 0.068, dark);
        if (L === 2) tube(a[0], [-a[1][0], a[1][1], a[1][2]], 0.083, paint);
      }
      break;
    }
    default:
      throw Error('Unknown component ' + id);
  }
  const model = b.finish(null, false, false);
  const bounds = new T.Box3().setFromObject(model);
  model.position.sub(bounds.getCenter(V()));
  const root = new T.Group();
  root.name = id;
  root.add(model);
  root.userData.radius = bounds.getBoundingSphere(new T.Sphere()).radius;
  return root;
}
