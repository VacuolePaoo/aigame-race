import { coachwork, specs, toySpecs } from './coachwork.js';
import { T, V, PI, tau, cos, sin, clamp, texture, Batch, basic, standard, flare, frame } from './kit.js';
const paints = [0xff2918, 0xfafaff, 0xffb30b, 0x1180ff, 0x02daac, 0xa434ff];
const carbon = 0x15181f,
  black = 0x080910,
  trim = 0x363c49,
  red = 0xc9161c;
// A longitudinal loft using non-uniform profile stations. Preserve the shoulder crease while
// smoothing in the long direction. Each column of the profile sweeps a separate body contour.
function loft(batch, rows, surface, arch = () => 0) {
  const verts = [],
    idx = [],
    n = rows[0].length * 2 - 2;
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    for (let j = 0; j < n; j++) {
      const [x, y, z] = j < row.length ? row[j] : row[n - j];
      verts.push(j < row.length ? x : -x, Math.max(y, arch(x, y, z)), z);
      if (i) {
        const a = (i - 1) * n + j,
          b = (i - 1) * n + ((j + 1) % n);
        idx.push(a, b, a + n, b, b + n, a + n);
      }
    }
  }
  for (let j = 1; j < n - 1; j++) {
    const k = (rows.length - 1) * n;
    idx.push(0, j + 1, j, k, k + j, k + j + 1);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(verts, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  batch.add(g, 0, 0, 0, 1, 1, 1, surface);
  g.dispose();
}
function panels(table, num = 4) {
  const paths = table[0].map(
    (_, k) =>
      new T.CatmullRomCurve3(
        table.map((r) => V(r[0], r[k], 0)),
        false,
        'catmullrom',
        0.33
      )
  );
  return Array.from({ length: (table.length - 1) * num + 1 }, (_, i) =>
    paths.map((curve) => curve.getPoint(i / ((table.length - 1) * num)).y)
  );
}
function plate(label) {
  return basic(
    0xffffff,
    texture(384, 168, (c) => {
      c.fillStyle = '#efe6cd';
      c.fillRect(0, 0, 384, 168);
      c.textAlign = 'center';
      c.fillStyle = '#0c2032';
      c.font = 'bold 36px sans-serif';
      c.fillText('湾 岸   5 3 0', 192, 44);
      c.font = '900 114px Arial';
      c.fillText(label, 192, 150);
      for (const x of [24, 360]) {
        c.beginPath();
        c.arc(x, 24, 7, 0, tau);
        c.fill();
      }
    })
  );
}
function makeWheel(world, driver, side, rear, radius, style, fit) {
  const mods = fit?.build.parts;
  const { colored, rubber, steel, chrome } = world.carMats,
    toy = world.track.toy;
  const b = new Batch(colored),
    t = PI / 2,
    depth = (toy ? 0.397 : 0.319) + (mods?.tire === 1 ? 0.031 : 0),
    edge = depth / 2;
  b.tube(V(-edge + 0.04, 0, 0), V(edge - 0.04, 0, 0), radius, rubber, radius, 36);
  for (const dir of [-1, 1]) {
    b.ring(dir * (edge - 0.045), 0, 0, radius - 0.046, 0.046, rubber, 0, t);
    b.tube(V(dir * (edge - 0.055), 0, 0), V(dir * edge, 0, 0), radius - 0.048, rubber, radius - 0.048, 36);
  }
  for (const j of [-1, 0, 1]) b.ring(j * 0.071, 0, 0, radius - 0.005, 0.006, 0x292b34, 0, t);
  b.tube(V(side * edge, 0, 0), V(side * (edge + 0.008), 0, 0), radius * 0.768, black, radius * 0.768, 36);
  b.ring(side * (edge + 0.009), 0, 0, radius * 0.713, toy ? 0.019 : 0.012, chrome, 0, t);
  if (toy) b.ring(side * edge, 0, 0, radius * 0.834, 0.011, 0xffbf2f, 0, t);
  const lip = side * (edge + 0.012);
  b.tube(V(lip, 0, 0), V(lip + 0.006 * side, 0, 0), radius * 0.47, steel, radius * 0.47, 24);
  if (mods?.brake) {
    b.tube(V(side * edge, 0, 0), V(lip, 0, 0), radius * 0.638, steel, radius * 0.638, 32);
    b.box(lip, 0.03, -0.178, 0.036, 0.214, 0.083, mods.brake === 2 ? 0xffb91a : 0xfb3214);
  }
  if (mods?.tire === 2)
    for (let i = 0; i < 32; i++) {
      const a = (tau * i) / 32;
      b.box(0, radius * cos(a), radius * sin(a), depth * 0.98, 0.017, 0.039, 0x262933, a, 0.14);
    }
  const spokes = mods ? [5, 6, 10][mods.rim] : toy ? 5 : style ? 6 : 9;
  for (let j = 0; j < spokes; j++) {
    const angle = (j * tau) / spokes;
    const at = (a, r, d) => V(lip + d * side, radius * r * sin(a), radius * r * cos(a));
    b.tube(
      at(angle, 0.11, 0.027),
      at(angle + 0.17, 0.7, 0.009),
      toy ? 0.043 : 0.026,
      toy ? chrome : steel,
      toy ? 0.062 : 0.015,
      5
    );
    if (mods?.rim === 2 || (!mods && !style && !toy))
      b.tube(at(angle, 0.36, 0.016), at(angle - 0.035, 0.694, 0.012), 0.012, steel, 0.01, 4);
    b.tube(at(angle, 0.165, 0.033), at(angle, 0.165, 0.038), 0.012, chrome, 0.012, 6);
  }
  b.tube(V(lip, 0, 0), V(lip + side * 0.036, 0, 0), radius * 0.138, toy ? 0xff4020 : carbon, radius * 0.138, 16);
  b.ring(lip + side * 0.026, 0, 0, radius * 0.18, 0.011, chrome, 0, t, 16);
  return b.finish(null, false);
}
export function carMaterials() {
  return {
    rubber: standard(0x13151a, 0.02, 0.87),
    steel: standard(0x5f6470, 0.8, 0.23),
    chrome: standard(0xf5eee1, 0.92, 0.17),
    glass: standard(0x122131, 0.65, 0.11, { envMapIntensity: 1.16 }),
    colored: standard(0xffffff, 0.24, 0.41, { vertexColors: true }),
    head: basic(new T.Color(3.1, 3.5, 3.9)),
    shadow: basic(
      0x030713,
      texture(192, 256, (c, w, h) => {
        for (let j = 1; j <= 26; j++) {
          c.fillStyle = '#00000018';
          c.beginPath();
          c.roundRect(12 + j, 12 + j, w - 24 - 2 * j, h - 24 - 2 * j, 39);
          c.fill();
        }
      }),
      {
        transparent: true,
        depthWrite: false,
        opacity: 0.93,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }
    ),
  };
}
export class Car {
  constructor(world, paint, index = -1, ghost = false, model = 0) {
    this.model = model;
    this.world = world;
    this.index = index;
    this.ghost = ghost;
    const toy = (this.toy = !!world.track.toy),
      detail = index === -1;
    const { colored, head, chrome, steel, rubber, glass } = world.carMats;
    this.root = new T.Group();
    this.rig = new T.Group();
    this.shell = new T.Group();
    this.root.add(this.rig);
    this.rig.add(this.shell);
    this.color = paints[paint];
    this.tail = basic(new T.Color(2.35, 0.061, 0.016));
    this.paint = new T.MeshPhysicalMaterial({
      color: this.color,
      metalness: toy ? 0.55 : 0.35,
      roughness: 0.238,
      clearcoat: 1,
      clearcoatRoughness: 0.135,
      side: T.DoubleSide,
      envMapIntensity: 1.08,
    });
    const b = new Batch(colored),
      parts = Array.from({ length: 8 }, () => new Batch(colored));
    const fit = (this.fit = index === -1 && !ghost ? (world.race?.tune ?? world.fit) : null);
    this.struts = [];
    this.arms = [];
    this.wheels = [];
    this.flames = [];
    this.lights = [];
    const [zFront, zBack, rFront, rBack, gauge] = (toy ? toySpecs : specs)[model];
    const lamp = (x, y, z, w, h, col, power) => {
      const m = flare(world.glow, col, w, h, power);
      m.position.set(x, y, z);
      this.shell.add(m);
      return m;
    };
    for (let i = 0; i < 4; i++) {
      const s = i % 2 ? 1 : -1,
        back = i > 1,
        r = back ? rBack : rFront;
      const x = s * ((model || !toy ? gauge : back ? 0.99 : 0.934) + (fit?.build.values.trackWidth || 0) / 1000),
        z = back ? zBack : zFront;
      const wheel = makeWheel(world, index, s, back, r, model % 3, fit);
      this.rig.add(wheel);
      wheel.position.set(x, r, z);
      wheel.userData = { back, r };
      if (fit) {
        const v = fit.build.values;
        wheel.rotation.order = 'YZX';
        wheel.rotation.z = (s * (back ? v.camberR : v.camberF) * PI) / 180;
        wheel.rotation.y = (s * (back ? v.toeR : v.toeF) * PI) / 180;
        wheel.userData.convergence = wheel.rotation.y;
      }
      this.wheels.push(wheel);
      if (fit) {
        const strut = new Batch(colored),
          color = [0xff5523, 0x00c3cf, 0xffb019][fit.build.parts.damper];
        strut.tube(V(0, 0, 0), V(0, 0.56, 0), 0.039, chrome, 0.039, 10);
        strut.tube(V(0, 0, 0), V(0, 0.27, 0), 0.062, steel, 0.062, 10);
        const turns = 6 + fit.build.parts.spring,
          points = [];
        for (let j = 0; j <= turns * 14; j++) {
          const a = (tau * j) / 14;
          points.push(V(0.101 * cos(a), 0.089 + (0.421 * j) / (turns * 14), 0.101 * sin(a)));
        }
        const helix = new T.TubeGeometry(new T.CatmullRomCurve3(points), turns * 14, 0.017, 6, false);
        strut.add(helix, 0, 0, 0, 1, 1, 1, color);
        helix.dispose();
        for (const height of [0.079, 0.512])
          strut.tube(V(0, height, 0), V(0, height + 0.032, 0), 0.128, chrome, 0.128, 16);
        if (fit.build.parts.damper === 2) {
          strut.tube(V(0, 0.134, 0.172), V(0, 0.401, 0.172), 0.056, color, 0.056, 12);
          strut.tube(V(0, 0.401, 0.172), V(0, 0.46, 0), 0.017, steel);
        }
        // Wishbones pivot at the hub. Their inner mounts follow the sprung shell.
        const arms = new Batch(colored);
        for (const h of [-0.09, 0.069])
          for (const sign of [-1, 1]) {
            arms.tube(V(0, h, 0), V(-s * 0.625, h, sign * 0.21), 0.026, chrome, 0.039, 8);
            arms.ball(-s * 0.625, h, sign * 0.21, 0.049, 0.055, 0.064, color);
          }
        arms.tube(V(0, 0, 0), V(-s * 0.73, 0, 0), 0.037, steel);
        const arm = arms.finish(this.rig, false);
        arm.position.set(x, r, z);
        this.arms.push(arm);
        const link = strut.finish(this.rig, false);
        link.position.set(x - s * 0.29, r, z);
        if (model === 5 || model === 7) link.scale.set(0.73, 0.61, 0.73);
        link.userData.base = link.scale.y;
        this.struts.push(link);
      }
      const cover = parts[4 + i];
      cover.tube(V(x + s * 0.178, r, z), V(x + s * (toy ? 0.267 : 0.23), r, z), r * 0.14, chrome, r * 0.14, 16);
      cover.tube(
        V(x + s * (toy ? 0.268 : 0.231), r, z),
        V(x + s * (toy ? 0.275 : 0.237), r, z),
        r * 0.095,
        this.paint,
        r * 0.095,
        16
      );
      if (model) {
        const panel = toy || model === 5 ? chrome : this.paint;
        for (let j = 0; j < 9; j++) {
          const pos = (t) =>
            V(
              s * (gauge + (toy ? 0.17 : 0.125)),
              r + 0.045 + (r + 0.051) * sin((t * PI) / 9),
              z + (r + 0.058) * cos((t * PI) / 9)
            );
          cover.tube(pos(j), pos(j + 1), 0.024, panel, 0.022, 5);
        }
      } else if (!toy) {
        for (let j = 0; j < 12; j++) {
          const v = (j) =>
            V(
              s * (1.043 + 0.006 * sin((j * PI) / 12)),
              0.378 + 0.423 * sin((j * PI) / 12),
              z + 0.428 * cos((j * PI) / 12)
            );
          cover.tube(v(j), v(j + 1), 0.02, this.paint, 0.02, 5);
        }
      } else {
        b.tube(V(0, r, z), V(x, r, z), 0.099, chrome, 0.099, 14);
        cover.round(x, 0.063 + 2 * r, z, 0.398, 0.063, r * 1.16, 0.025, this.paint);
      }
    }
    if (model === 0) {
      b.round(0, 0.238, 0, 1.59, 0.227, 3.96, 0.063, carbon);
      const body = this.paint;
      if (!toy) {
        const stations = [
          [-2.31, 0.81, 0.51],
          [-2.22, 0.955, 0.626],
          [-1.93, 1.012, 0.73],
          [-1.46, 1.06, 0.817],
          [-1.16, 1.047, 0.81],
          [-0.94, 0.997, 0.807],
          [-0.18, 0.981, 0.821],
          [0.67, 1.015, 0.866],
          [1.34, 1.069, 0.949],
          [1.79, 1.058, 0.938],
          [2.12, 1.036, 0.905],
          [2.236, 0.964, 0.865],
        ];
        const hull = panels(stations, 8).map(([z, w, y]) => {
          const d = Math.min(abs(z - zBack), abs(z - zFront)),
            a = d < 0.449 ? 0.399 + Math.sqrt(0.449 ** 2 - d ** 2) : 0.202;
          const flare = clamp(1 - d * 1.44) * 0.113;
          return [
            [0, 0.178, z],
            [0.69, 0.178, z],
            [0.74, 0.238, z],
            [w * 0.92, 0.201, z],
            [w * 0.99, 0.267, z],
            [w * 0.999, 0.493, z],
            [w, y - 0.078 + flare, z],
            [w * 0.977, y - 0.016 + flare, z],
            [w * 0.927, y + flare, z],
            [w * 0.781, y + 0.016, z],
            [0, y + 0.028, z],
          ];
        });
        loft(b, hull, body, (x, y, z) => {
          const d = Math.min(abs(z - zBack), abs(z - zFront));
          return x > 0.805 && d < 0.429 ? 0.366 + Math.sqrt(0.429 ** 2 - d * d) : 0;
        });
        b.round(0, 0.171, 0, 1.875, 0.108, 2.16, 0.04, carbon);
        // Glasshouse and the painted roof skin.
        loft(
          b,
          panels(
            [
              [-1.047, 0.831, 0.814],
              [-0.898, 0.846, 0.901],
              [-0.274, 0.761, 1.298],
              [-0.115, 0.745, 1.328],
              [0.567, 0.719, 1.318],
              [0.747, 0.723, 1.263],
              [1.498, 0.878, 0.907],
            ],
            6
          ).map(([z, w, y]) => [
            [0, 0.776, z],
            [w, 0.801, z],
            [w * 0.988, y - 0.051, z],
            [w * 0.911, y, z],
            [0, y + 0.025, z],
          ]),
          glass
        );
        loft(
          b,
          panels(
            [
              [-0.292, 0.68, 1.302],
              [-0.165, 0.744, 1.341],
              [0.559, 0.736, 1.34],
              [0.776, 0.688, 1.285],
            ],
            5
          ).map(([z, w, y]) => [
            [0, y - 0.037, z],
            [w, y - 0.063, z],
            [w, y - 0.014, z],
            [0.66 * w, y + 0.015, z],
            [0, y + 0.021, z],
          ]),
          body
        );
        for (const s of [-1, 1]) {
          const k = s < 0 ? 2 : 3;
          b.tube(V(0.832 * s, 0.84, -0.999), V(0.703 * s, 1.294, -0.262), 0.043, body, 0.037, 8);
          b.face(
            [
              [s * 0.709, 1.303, 0.668],
              [s * 0.784, 0.847, 0.451],
              [s * 0.935, 0.865, 1.46],
              [s * 0.725, 1.249, 0.806],
            ],
            body
          );
          b.tube(V(0.703 * s, 1.306, 0.662), V(0.866 * s, 0.92, 1.461), 0.083, body, 0.072, 8);
          b.tube(V(s * 0.72, 1.307, 0.105), V(s * 0.82, 0.839, 0.17), 0.036, black, 0.042, 5);
          b.tube(V(s * 0.972, 0.824, -0.91), V(s * 1.057, 0.964, -0.762), 0.037, carbon);
          parts[k].round(s * 1.124, 0.972, -0.749, 0.269, 0.123, 0.177, 0.045, body);
          parts[k].round(s * 1.134, 0.963, -0.663, 0.211, 0.079, 0.013, 0.006, glass);
          parts[k].box(s * 1.128, 0.967, -0.835, 0.186, 0.009, 0.018, head);
          b.box(s * 0.986, 0.72, 0.454, 0.033, 0.042, 0.196, carbon);
          b.box(s * 1.004, 0.735, 0.443, 0.022, 0.026, 0.156, chrome);
          b.face(
            [
              [s * 1.01, 0.253, 0.898],
              [s * 1.018, 0.614, 0.905],
              [s * 0.998, 0.555, 0.489],
            ],
            black
          );
          b.tube(V(s * 0.993, 0.657, -0.944), V(s * 0.997, 0.688, 0.971), 0.011, body);
          parts[k].round(s * 0.984, 0.184, 0.015, 0.144, 0.166, 2.086, 0.039, body);
          parts[k].box(s * 1.035, 0.103, 0.012, 0.161, 0.048, 2.168, carbon);
          // Recessed projector lamps and lower ducts.
          b.round(0.699 * s, 0.524, -2.266, 0.509, 0.169, 0.095, 0.037, black, 0.06, -s * 0.26, 0);
          b.round(0.701 * s, 0.54, -2.322, 0.475, 0.046, 0.03, 0.011, head, 0.05, -s * 0.26, 0);
          b.box(0.896 * s, 0.496, -2.262, 0.033, 0.09, 0.034, head);
          b.round(0.787 * s, 0.311, -2.258, 0.322, 0.122, 0.101, 0.024, black, 0, -s * 0.23, 0);
          parts[0].box(0.783 * s, 0.245, -2.26, 0.395, 0.037, 0.237, body, 0, -s * 0.221, 0);
          b.face(
            [
              [s * 0.228, 0.75, -1.93],
              [s * 0.568, 0.765, -1.84],
              [s * 0.517, 0.821, -1.456],
              [s * 0.354, 0.818, -1.416],
            ],
            carbon
          );
          for (let i = 0; i < 3; i++)
            b.box(s * 0.438, 0.786 + i * 0.0135, -1.78 + i * 0.089, 0.219, 0.025, 0.034, steel);
          // Rear valance and circular brake lamp optics.
          b.round(0.649 * s, 0.733, 2.206, 0.715, 0.287, 0.086, 0.037, black, 0, s * 0.091, 0);
          for (const x of [0.481, 0.809]) {
            const z = 2.275 - (x - 0.481) * 0.081;
            b.tube(V(s * x, 0.736, z - 0.074), V(s * x, 0.736, z), 0.137, carbon, 0.137, 32);
            b.tube(V(s * x, 0.736, z), V(s * x, 0.736, z + 0.015), 0.121, 0x81040a, 0.121, 32);
            b.ring(s * x, 0.736, z + 0.018, 0.101, 0.017, this.tail);
            b.ring(s * x, 0.736, z + 0.019, 0.07, 0.004, red);
            b.tube(V(s * x, 0.736, z + 0.014), V(s * x, 0.736, z + 0.023), 0.038, 0x530813, 0.038, 24);
            this.lights.push(lamp(s * x, 0.736, z + 0.046, 0.69, 0.509, 0xff1c07, 0.31));
          }
          b.box(0.831 * s, 0.421, 2.255, 0.244, 0.032, 0.017, this.tail);
          b.round(0.724 * s, 0.295, 2.208, 0.476, 0.18, 0.165, 0.052, black);
        }
        b.round(0, 0.327, -2.317, 1.048, 0.23, 0.07, 0.05, black);
        for (let i = -5; i <= 5; i++) b.box(0.085 * i, 0.333, -2.357, 0.014, 0.189, 0.014, trim);
        parts[0].round(0, 0.164, -2.199, 2.057, 0.104, 0.451, 0.04, carbon);
        parts[0].box(0, 0.196, -2.373, 1.912, 0.052, 0.115, body);
        b.box(0, 0.68, -2.169, 0.114, 0.028, 0.105, chrome, 0.38);
        b.round(0, 0.747, 2.241, 0.558, 0.226, 0.029, 0.017, carbon);
        b.box(0, 0.744, 2.265, 0.097, 0.044, 0.027, chrome, 0, 0, 0.37);
        b.round(0, 0.416, 2.237, 0.631, 0.297, 0.073, 0.025, black);
        b.box(
          0,
          0.421,
          2.278,
          0.531,
          0.226,
          0.012,
          plate(['01-70', '73-50', '25-10', '08-44', '22-72', '09-36', '32-19'][index] || '08-86')
        );
        b.round(0, 0.941, 1.971, 1.907, 0.069, 0.52, 0.026, body, -0.063);
        for (let j = 0; j < 9; j++)
          b.box(0, 1.245 - j * 0.035, 0.82 + j * 0.073, 1.181 + j * 0.012, 0.006, 0.009, trim);
        if (index >= 0 && index % 2) {
          for (let s of [-1, 1]) {
            b.box(s * 0.17, 1.362, 0.191, 0.207, 0.012, 0.802, 0xf8edd8);
            b.box(s * 0.17, 0.989, 1.969, 0.212, 0.014, 0.515, 0xf8edd8);
          }
        }
      } else {
        // Die-cast hot rod: pinched waist, exposed blower, large rear tyres and twin megaphones.
        loft(
          b,
          panels(
            [
              [-2.215, 0.492, 0.625],
              [-2.067, 0.629, 0.805],
              [-1.553, 0.661, 0.729],
              [-0.693, 0.699, 0.879],
              [-0.27, 0.847, 0.892],
              [0.543, 0.84, 0.949],
              [1.11, 0.729, 1.027],
              [1.886, 0.811, 0.945],
              [2.096, 0.689, 0.819],
            ],
            6
          ).map(([z, w, y]) => [
            [0, 0.164, z],
            [w * 0.91, 0.181, z],
            [w, 0.409, z],
            [w, y - 0.073, z],
            [w * 0.88, y, z],
            [0, y + 0.026, z],
          ]),
          body
        );
        loft(
          b,
          panels(
            [
              [-0.574, 0.56, 0.86],
              [-0.137, 0.611, 1.355],
              [0.11, 0.619, 1.416],
              [0.54, 0.614, 1.419],
              [0.884, 0.589, 1.32],
              [1.1, 0.56, 0.954],
            ],
            5
          ).map(([z, w, y]) => [
            [0, 0.798, z],
            [w, 0.839, z],
            [w * 0.95, y - 0.047, z],
            [w * 0.84, y, z],
            [0, y + 0.036, z],
          ]),
          glass
        );
        b.round(0, 1.423, 0.334, 1.119, 0.113, 0.741, 0.055, body);
        b.round(0, 1.471, 0.35, 0.251, 0.031, 0.767, 0.015, 0xffdb35);
        b.round(0, 0.834, -1.297, 0.969, 0.372, 0.943, 0.069, steel);
        for (let j = 0; j < 8; j++) b.box(0, 0.943, -1.669 + j * 0.109, 1.067, 0.112, 0.049, chrome);
        b.round(0, 1.085, -1.32, 0.866, 0.202, 0.677, 0.052, chrome);
        for (const x of [-0.268, 0, 0.268]) {
          b.tube(V(x, 1.118, -1.481), V(x, 1.118, -1.821), 0.14, chrome, 0.117, 20);
          b.tube(V(x, 1.118, -1.819), V(x, 1.118, -1.83), 0.091, black, 0.091, 20);
        }
        b.round(0, 0.516, -2.214, 0.932, 0.47, 0.09, 0.04, chrome);
        b.box(0, 0.504, -2.266, 0.832, 0.39, 0.013, black);
        for (let j = -4; j <= 4; j++) b.box(j * 0.084, 0.504, -2.286, 0.019, 0.37, 0.033, chrome);
        parts[0].round(0, 0.239, -2.234, 1.777, 0.142, 0.202, 0.056, 0xffcf27);
        b.box(0, 0.633, 2.079, 1.306, 0.281, 0.076, black);
        b.box(
          0,
          0.618,
          2.137,
          0.462,
          0.199,
          0.02,
          basic(
            whiteFire(),
            texture(256, 100, (c) => {
              c.fillStyle = '#191429';
              c.fillRect(0, 0, 256, 100);
              c.fillStyle = '#ffc839';
              c.font = 'italic 1000 68px Arial';
              c.fillText('BLAZE', 10, 76);
            })
          )
        );
        for (const s of [-1, 1]) {
          const k = s < 0 ? 2 : 3;
          b.tube(V(s * 0.536, 1.401, 0.649), V(s * 0.695, 0.91, 1.255), 0.086, body, 0.126);
          b.tube(V(s * 0.534, 1.38, -0.095), V(s * 0.622, 0.899, -0.592), 0.044, chrome);
          for (let i = 0; i < 3; i++) {
            const z = -1.223 + i * 0.202;
            b.tube(V(s * 0.406, 0.924, z), V(s * 0.941, 0.433, z + 0.34), 0.079, chrome, 0.079, 9);
            parts[k].tube(
              V(s * 0.941, 0.433, z + 0.34),
              V(s * (1.04 + i * 0.089), 0.55 + i * 0.131, 0.564),
              0.085,
              chrome,
              0.104,
              14
            );
            parts[k].tube(
              V(s * (1.04 + i * 0.089), 0.55 + i * 0.131, 0.564),
              V(s * (1.04 + i * 0.089), 0.55 + i * 0.131, 0.573),
              0.081,
              black,
              0.081,
              14
            );
            b.box(s * (0.354 + i * 0.102), 0.656, 2.153, 0.057, 0.177, 0.033, this.tail, 0, 0, s * 0.31);
            b.tube(V(s * 0.68, 0.594, -1.94), V(s * 0.68, 0.594, -2.126), 0.117, chrome, 0.11, 20);
            b.tube(V(s * 0.68, 0.594, -2.123), V(s * 0.68, 0.594, -2.14), 0.087, head, 0.087, 20);
            const y = 0.846 + i * 0.071;
            b.face(
              [
                [s * 0.109, y, 2.087 - i * 0.06],
                [s * 0.376, y, 2.087 - i * 0.06],
                [s * (0.154 + i * 0.148), 0.99, 1.409 - i * 0.12],
              ],
              0xffbd22
            );
          }
          b.face(
            [
              [s * 0.853, 0.477, -0.255],
              [s * 0.853, 0.771, -0.282],
              [s * 0.853, 0.876, 0.68],
              [s * 0.853, 0.688, 0.273],
              [s * 0.853, 0.737, 0.815],
            ],
            0xffcd27
          );
          this.lights.push(lamp(s * 0.466, 0.662, 2.19, 0.98, 0.517, 0xff490e, 0.548));
        }
      }
      function whiteFire() {
        return 0xfff5d7;
      }
      const spoilerH = toy ? 1.396 : index >= 0 && index % 3 === 1 ? 1.015 : 1.224;
      // Keep the mounting brackets on the chassis when the blade is knocked off.
      for (const s of [-1, 1]) {
        b.box(s * 0.59, 0.958 + (spoilerH - 0.96) * 0.46, 1.917, 0.041, spoilerH - 0.894, 0.169, steel, -0.22);
        parts[1].round(s * 1.034, spoilerH - 0.013, 1.997, 0.047, 0.165, 0.404, 0.018, body, -0.115);
        parts[1].box(0.949 * s, spoilerH + 0.041, 1.976, 0.075, 0.012, 0.335, toy ? 0xffbf09 : body, -0.098);
        b.round(s * 0.611, 0.171, 2.068, 0.796, 0.083, 0.402, 0.035, carbon);
        const pipes = toy ? [0.532] : [0.602, 0.79];
        for (const xp of pipes) {
          const x = xp * s,
            r = toy ? 0.137 : 0.077;
          b.tube(V(x, 0.294, 2.008), V(x, 0.294, 2.364), r, chrome, r, 24);
          b.tube(V(x, 0.294, 2.36), V(x, 0.294, 2.374), r * 0.845, black, r * 0.845, 24);
          b.ring(x, 0.294, 2.369, r * 0.949, 0.008, steel, 0, 0, 0, 20);
        }
        const x = (toy ? 0.532 : 0.696) * s;
        const flame = new T.Mesh(new T.ConeGeometry(0.121, 1, 12), world.fire);
        flame.rotation.x = PI / 2;
        flame.position.set(x, 0.294, 2.861);
        this.shell.add(flame);
        this.flames.push([flame, lamp(x, 0.284, 2.53, 1.41, 0.81, 0x18ecff, 0)]);
        lamp(s * 0.675, 0.573, -2.405, 0.887, 0.307, 0xbdedff, 0.49);
      }
      parts[1].round(0, spoilerH, 1.968, 2.079, 0.074, 0.364, 0.034, toy ? body : carbon, -0.098);
      parts[1].box(0, spoilerH + 0.018, 2.151, 2.057, 0.026, 0.024, toy ? 0xffcc21 : body);
      parts[1].box(0, spoilerH - 0.003, 2.163, 0.509, 0.014, 0.012, this.tail);
      for (let j = -3; j <= 3; j++) b.box(j * 0.146, 0.144, 2.209, 0.027, 0.129, 0.319, carbon, -0.136);
    } else {
      coachwork({ car: this, b, parts, loft, panels, plate, lamp });
      for (const s of [-1, 1]) {
        const x = (model === 5 ? 0.142 : 0.553) * s;
        const jet = new T.Mesh(new T.ConeGeometry(0.119, 1, 12), world.fire);
        jet.rotation.x = PI / 2;
        jet.position.set(x, 0.298, 2.791);
        this.shell.add(jet);
        this.flames.push([jet, lamp(x, 0.284, 2.452, 1.4, 0.81, 0x18ecff, 0)]);
      }
    }
    if (fit) {
      const { parts: mods, values: v } = fit.build;
      this.shell.position.y = fit.ride;
      // Exterior upgrades belong to the existing impact zones, not a permanent overlay.
      if (mods.front || v.lip !== 45) {
        const reach = 0.24 + v.lip / 370;
        parts[0].box(0, 0.147, -2.247, 2.117, 0.046, reach, carbon);
        for (const s of [-1, 1])
          for (let i = 0; i < mods.front; i++)
            parts[0].box(s * 1.037, 0.198 + i * 0.104, -2.21, 0.196, 0.035, 0.431, chrome, 0.19);
      }
      if (mods.wing || v.angle !== 7) {
        const y = (model === 4 ? 1.94 : model === 3 || model === 8 ? 1.74 : 1.51) + mods.wing * 0.099,
          z = 1.921;
        for (const s of [-1, 1]) {
          parts[1].tube(V(s * 0.728, 0.804, 1.812), V(s * 0.728, y, z), 0.039, steel);
          parts[1].box(s * 1.101, y, z, 0.035, 0.273, 0.592, this.paint, (-v.angle * PI) / 180);
        }
        for (let i = 0; i < Math.max(1, mods.wing); i++)
          parts[1].box(0, y + i * 0.131, z + i * 0.162, 2.24, 0.057, 0.44, carbon, (-v.angle * PI) / 180);
      }
      if (mods.exhaust && model !== 9)
        for (const s of [-1, 1]) {
          b.tube(
            V(s * 0.722, 0.255, 1.83),
            V(s * 0.722, 0.255, 2.508),
            0.12,
            mods.exhaust === 2 ? 0x7078ca : chrome,
            0.132,
            20
          );
          b.tube(V(s * 0.722, 0.255, 2.5), V(s * 0.722, 0.255, 2.517), 0.11, black, 0.11, 20);
        }
    }
    b.finish(this.shell);
    this.parts = parts.map((v, i) => {
      const mesh = v.finish(this.shell);
      mesh.name = Racing.parts[i];
      return mesh;
    });
    const shadow = new T.Mesh(new T.PlaneGeometry(3.12, 5.979), world.carMats.shadow);
    shadow.rotation.x = -PI / 2;
    shadow.position.y = 0.049;
    this.root.add(shadow);
    this.shadow = shadow;
    if (ghost) {
      this.root.traverse((v) => {
        if (v.material) {
          v.material = v.material.clone();
          v.material.transparent = true;
          v.material.opacity = 0.36;
          v.material.depthWrite = false;
          v.material.side = T.FrontSide;
          v.castShadow = false;
        }
      });
    }
    world.scene.add(this.root);
  }
  // Use the same articulated rig in the workshop dyno and on the race course.
  poseSuspension(displacements) {
    for (let i = 0; i < this.wheels.length; i++) {
      const wheel = this.wheels[i],
        offset = displacements?.[i] || 0;
      wheel.position.y = wheel.userData.r + offset;
      const link = this.struts[i];
      if (!link) continue;
      const height =
        this.shell.position.y + this.shell.rotation.z * link.position.x - this.shell.rotation.x * link.position.z;
      const deflection = height - offset;
      const arm = this.arms[i];
      arm.position.y = wheel.position.y;
      arm.rotation.z = (i % 2 ? -1 : 1) * Math.atan2(deflection, 0.625);
      link.position.y = wheel.position.y + deflection * 0.37;
      link.scale.y = link.userData.base * clamp(1 + (deflection * 0.63) / 0.56, 0.54, 1.47);
    }
  }
  update(p, clock, dt, hit = 0) {
    const track = this.world.track;
    const f = frame(track, p.z),
      air = track.jump(p.z);
    this.root.position.copy(f.at(p.x * 6.6, 0.026));
    this.root.quaternion.copy(f.q);
    this.shadow.visible = !this.ghost && air < 0.68;
    this.rig.position.y = air;
    const ride = p.ride,
      setup = this.fit;
    if (p.missing != null)
      for (let i = 0; i < this.parts.length; i++) {
        const part = this.parts[i];
        part.visible = !(p.missing & (1 << i));
        // Minor contacts bend an attached panel before the mounting points fail.
        const ding = part.visible ? p.damage?.[i] || 0 : 0;
        part.rotation.z = (i % 2 ? -1 : 1) * ding * 0.27;
        part.position.y = -ding * 0.21;
      }
    this.rig.rotation.y = -0.018 * p.lat - (p.steer || 0) * (0.055 + 0.334 * (p.drift || 0)) * clamp(p.v / 24);
    this.rig.rotation.x = Math.atan2(track.jump(p.z + 1) - track.jump(p.z - 1), 2) * 0.75;
    const acceleration = clamp((p.v - (this.previous ?? p.v)) / Math.max(dt, 0.003), -30, 24);
    this.previous = p.v;
    this.shell.rotation.x = ride
      ? ride.pitch + hit * 0.02
      : lerpSpring(this.shell.rotation.x, acceleration * 0.00148 + hit * 0.02, dt, 10);
    this.shell.rotation.z = ride
      ? ride.roll
      : lerpSpring(this.shell.rotation.z, (p.lat * 0.016 + (p.steer || 0) * 0.026) * clamp(p.v / 25), dt, 10);
    this.shell.position.y = (setup?.ride || 0) + (ride?.heave ?? sin(p.z * 0.53) * 0.006) - 0.025 * hit;
    this.poseSuspension(ride?.wheels);
    for (const w of this.wheels) {
      w.rotation.order = 'YZX';
      w.rotation.x = -p.z / w.userData.r;
      w.rotation.y =
        (w.userData.convergence || 0) - (w.userData.back ? 0 : (p.steer || 0) * 0.205 * (setup?.rack || 1));
    }
    this.tail.color.setRGB(p.brake ? 5.4 : 2.05, p.brake ? 0.245 : 0.022, 0.004);
    for (const m of this.lights) {
      m.material.opacity = p.brake ? 0.86 : this.world.night ? 0.47 : 0.22;
    }
    this.thrust = lerpSpring(this.thrust || 0, p.boost || p.pad > 0 ? 1 : 0, dt, 14);
    for (const [jet, glint] of this.flames) {
      const k = this.thrust * (1.45 + 0.26 * sin(clock * 74));
      jet.visible = k > 0.01;
      jet.scale.y = k;
      jet.position.z = 2.351 + k / 2;
      glint.material.opacity = this.thrust * 0.92;
    }
    return f;
  }
}
function lerpSpring(a, b, dt, k) {
  return b + (a - b) * Math.exp(-k * dt);
}
const abs = Math.abs;
