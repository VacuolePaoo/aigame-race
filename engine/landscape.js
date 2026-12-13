import { V, PI, tau, sin, cos, rand, frame, texture, Batch, standard, basic } from './kit.js';
import { shelf } from './road.js';
import { coast } from './pacific.js';
import { ridge } from './ridge.js';
import { port } from './harbor.js';
import { mesa } from './mesa.js';
import { glacier } from './glacier.js';
import { workshop } from './workshop.js';
export const navy = 0x202642,
  ivory = 0xffedc3,
  red = 0xd7352e,
  wood = 0x673733,
  steel = 0x47556d;
const terrains = [coast, ridge, port, mesa, glacier, workshop];
// A parcel's local X points across the road. Trunks and foundations stay vertical on banked turns.
class Parcel {
  constructor(w) {
    this.w = w;
    this.id = w.track.id;
    this.t = w.track;
    this.r = rand(862 + 543 * this.id);
    this.layers = new Map();
    this.neon = w.bulb;
    this.labels = new Map();
    this.samples = w.track.points.map(([x, z]) => [x, z]);
    this.facades = [];
  }
  choose(set) {
    return set[Math.floor(this.r() * set.length)];
  }
  clear(d, pos, rad) {
    for (let j = 0; j < this.samples.length; j += 2) {
      if (Math.abs(j * 8 - d) < Math.max(56, rad * 1.65)) continue;
      const pt = this.samples[j],
        dx = pt[0] - pos.x,
        dz = pt[1] - pos.z;
      if (dx * dx + dz * dz < (rad + 14) ** 2) return false;
    }
    return true;
  }
  at(d, x = 0, dy = 0, spin = 0, y = null) {
    const f = frame(this.t, d),
      q = -f.dir;
    const position = V(
      f.x + cos(q) * x,
      y ?? f.y + shelf(this.id, d, Math.sign(x), Math.abs(x)) - 0.43,
      f.z - sin(q) * x
    );
    position.y += dy;
    const k = Math.floor(d / 125);
    let b = this.layers.get(k);
    if (!b) {
      b = new Batch(this.w.colorMat);
      this.layers.set(k, b);
    }
    this.b = b.anchor(position, q + spin);
    this.pos = position;
    this.rot = q + spin;
    return b;
  }
  along(d) {
    const f = frame(this.t, d);
    return this.at(d).anchor(f.o, f.q);
  }
  // Sweep a continuous profile between two actual road frames, including bank and grade.
  sweep(d, end, points, materials) {
    const f = frame(this.t, d),
      g = frame(this.t, end),
      b = this.at(d).anchor();
    for (let i = 0; i < points.length - 1; i++) {
      const u = points[i],
        v = points[i + 1];
      if (materials[i] != null) b.face([f.at(...u), f.at(...v), g.at(...v), g.at(...u)], materials[i]);
    }
  }
  moving(d, draw, update, range = 560) {
    const b = new Batch(this.w.colorMat);
    draw(b);
    const group = b.finish(this.w.scene, false);
    this.w.animate.push((time, z) => {
      group.visible = Math.abs(z - d) < range;
      if (group.visible) update(group, time);
    });
    return group;
  }
  finish() {
    for (const [k, b] of this.layers) this.w.chunks.push([k * 125 + 62, b.finish(this.w.scene)]);
    this.layers.clear();
  }
  logo(word, col = '#ff702b', bg = '#142035', vertical = false) {
    const key = word + col + bg + vertical;
    if (this.labels.has(key)) return this.labels.get(key);
    const map = texture(vertical ? 168 : 768, vertical ? 672 : 192, (c, w, h) => {
      c.fillStyle = bg;
      c.fillRect(0, 0, w, h);
      c.strokeStyle = col;
      c.lineWidth = 9;
      c.strokeRect(5, 5, w - 10, h - 10);
      c.fillStyle = col;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = 'italic 1000 121px Arial,sans-serif';
      if (vertical) {
        c.shadowColor = col;
        c.shadowBlur = 13;
        c.font = 'bold 110px sans-serif';
        [...word].forEach((ch, j) => c.fillText(ch, w / 2, (h * (j + 0.5)) / word.length, 131));
      } else c.fillText(word, w / 2, h * 0.553, w * 0.89);
    });
    const m = basic(0xffffff, map);
    this.labels.set(key, m);
    return m;
  }
  facade(index) {
    if (this.facades[index]) return this.facades[index];
    const night = this.id === 2,
      r = rand(800 + index);
    const map = texture(512, 1024, (c, x, y) => {
      c.fillStyle = night
        ? ['#191a39', '#312952', '#272849', '#191d34'][index]
        : ['#958888', '#ab9390', '#677a8b', '#617c8a'][index];
      c.fillRect(0, 0, x, y);
      const g = c.createLinearGradient(0, 0, 0, y);
      const base = night ? ['#171737', '#0b1429', '#392353'] : ['#86adbc', '#f3a26e', '#384057'];
      base.forEach((col, i) => g.addColorStop(i / 2, col));
      c.fillStyle = g;
      c.fillRect(6, 0, 500, y);
      const u = index % 2 ? 32 : 51.2,
        h = index === 1 ? 25.6 : 36.58;
      for (let i = 0; i < 512; i += u)
        for (let j = 0; j < 1024; j += h) {
          c.strokeStyle = night ? '#211d38' : '#373444';
          c.lineWidth = 3;
          c.strokeRect(i, j, u, h);
          c.fillStyle = night
            ? r() < 0.32
              ? ['#ffdb8c', '#7ae2fb', '#ef88fe', '#f8edcf'][index]
              : '#30244f'
            : r() < 0.15
              ? '#fff4c2'
              : '#1f2f54';
          c.globalAlpha = r() * 0.74 + 0.19;
          c.fillRect(i + 2, j + 3, u - 4, h * (0.34 + r() * 0.48));
          c.globalAlpha = 1;
          if (index === 0) {
            c.fillStyle = night ? '#3f3655' : '#fde4b8';
            c.fillRect(i, j, u, 8);
          }
        }
    });
    const m = standard(0xffffff, 0.21, 0.48, {
      map,
      emissiveMap: map,
      emissive: 0xffffff,
      emissiveIntensity: night ? 0.81 : 0.15,
      envMapIntensity: 0.27,
    });
    this.facades[index] = m;
    return m;
  }
  tower(d, x, W, H, index, lit = true) {
    const b = this.at(d, x);
    if (!this.clear(d, this.pos, W * 0.78)) return;
    const z = W * (0.74 + this.r() * 0.42),
      night = this.id === 2;
    const foundation = night ? Math.max(16, this.pos.y + 11) : 16;
    b.box(0, (H - foundation) * 0.5, 0, W, H + foundation, z, this.facade(index));
    const roof = night ? 0x252344 : 0x8c7e85;
    b.box(0, H, 0, W + 1, 1.05, z + 1, roof);
    b.box(0, H + 0.821, 0, W * 0.68, 2.4, z * 0.69, roof);
    if (index === 1 || index === 2) {
      b.box(0, H + 3, 0, W * 0.44, 6.2, W * 0.426, roof);
      b.tube(V(0, H + 5, 0), V(0, H + 13, 0), 0.166, steel);
      b.ball(0, H + 13, 0, 0.333, 0.412, 0.33, this.neon(0xff4733));
    }
    if (night && lit) {
      const col = this.neon([0x49ddff, 0xff2074, 0xffac25, 0x9e62ff][index]);
      for (const s of [-1, 1]) {
        b.box(-Math.sign(x) * W * 0.5, H * 0.5, s * z * 0.475, 0.381, H, 0.461, col);
        b.box(0, H * 0.941, s * z * 0.503, W, 0.561, 0.363, col);
      }
      if (this.r() > 0.35) {
        const j = Math.floor(this.r() * 8),
          word = ['夜航电台', '湾岸疾驰', '午夜车房', '光速街机', '深空旅社', '别来无恙', '银河剧场', '心跳百货'][
            j
          ];
        b.box(
          -Math.sign(x) * W * 0.436,
          Math.min(19, H * 0.49),
          z * 0.527,
          5.511,
          21.6,
          0.551,
          this.logo(word, ['#73fff8', '#ff5a90', '#ffc73f'][j % 3], '#131733', true)
        );
      }
    }
  }
  pine(d, x, h, snow = false) {
    const b = this.at(d, x),
      r = this.r;
    b.tube(V(0, -2, 0), V(0, h * 0.734, 0), h * 0.036, wood, h * 0.012, 5);
    const k = snow ? 0x124361 : this.choose([0x18403a, 0x225442, 0x103936, 0x173c38]);
    for (let j = 0; j < 4; j++) {
      const y = h * (0.221 + j * 0.15),
        w = h * (0.198 - j * 0.025);
      b.tube(V(0, y, 0), V(0, y + h * 0.401, 0), w, k, 0.01, 7);
      if (snow)
        b.tube(V(0, y + h * 0.061, 0), V(0, y + h * 0.417, 0), w * 0.91, j % 2 ? 0xc7e4ff : 0xf4fcff, 0.01, 7);
    }
  }
  palm(d, x, h, lean = 1.5) {
    const b = this.at(d, x),
      r = this.r;
    const tip = V(lean, h, 0);
    const col = this.choose([0x126252, 0x205942, 0x115047, 0x274537]);
    for (let i = 0; i < 7; i++) {
      const at = (u) => V(lean * u * u, h * u, 0);
      b.tube(
        at(i / 7).add(V(0, -0.09, 0)),
        at((i + 1) / 7),
        0.234 - i * 0.008,
        i % 2 ? 0x5b413d : 0x684941,
        0.184 - i * 0.008,
        6
      );
    }
    for (let i = 0; i < 13; i++) {
      const a = i * 2.399,
        l = h * (0.265 + r() * 0.17),
        rise = (i % 3) * 0.771 - 1.28;
      const p = (u, v) =>
        V(
          lean + cos(a) * u * l - sin(a) * v,
          h + sin(u * PI) * l * 0.242 + rise * u - Math.abs(v) * 0.49,
          sin(a) * u * l + cos(a) * v
        );
      for (let j = 0; j < 5; j++) {
        const u = j / 5;
        const wid = 0.167 * l * (0.265 + sin(PI * u));
        for (const s of [-1, 1]) b.face([p(u, 0), p(u + 0.274, wid * s), p(u + 0.2, 0)], j % 2 ? col : 0x2d6542);
      }
    }
    b.ball(lean, h - 0.22, 0, 0.597, 0.562, 0.55, 0x45302b);
  }
  maple(d, x, h, palette) {
    const b = this.at(d, x),
      r = this.r;
    b.tube(V(0, -1, 0), V(0, h * 0.829, 0), 0.353, wood, 0.132, 6);
    for (let j = 0; j < 7; j++) {
      const a = j * 2.4,
        v = V(h * 0.26 * cos(a), h * (0.59 + r() * 0.35), h * 0.26 * sin(a));
      b.tube(V(0, h * 0.42, 0), v, 0.133, wood, 0.072, 5);
      b.ball(v.x, v.y, v.z, h * 0.322, h * 0.224, h * 0.28, this.choose(palette), 0, 0, a);
    }
    b.ball(0, h, 0, h * 0.294, h * 0.266, h * 0.294, palette[0], 1);
  }
  house(d, x, size, roof, wall, snow = false) {
    const b = this.at(d, x, 0, x > 0 ? -PI * 0.5 : PI * 0.5);
    const k = size;
    b.box(0, 0.246 * k - 1, 0, k, 0.552 * k + 2, k * 0.79, wall);
    const window = this.neon(snow ? 0xffbd5e : 0xffdc8a, 1.12);
    for (const s of [-1, 1]) {
      b.box(s * k * 0.348, 0.571 * k, 0, k * 0.756, 0.075 * k, k * 0.988, snow ? 0xf9ffff : roof, 0, 0, -s * 0.327);
      b.box(s * k * 0.283, 0.268 * k, 0.399 * k, k * 0.201, 0.195 * k, 0.06, wood);
      b.box(s * k * 0.283, 0.271 * k, 0.408 * k, k * 0.163, 0.139 * k, 0.062, window);
      b.box(s * k * 0.283, 0.27 * k, 0.419 * k, k * 0.018, 0.153 * k, 0.06, wood);
      b.box(s * k * 0.497, 0.274 * k, 0, 0.151, 0.19 * k, k * 0.637, 0x493838);
      for (let i = -2; i <= 2; i++)
        b.box(s * k * 0.511, 0.277 * k, i * k * 0.112, 0.084, 0.146 * k, 0.086 * k, window);
    }
    b.box(0, 0.559 * k, 0, k * 0.657, 0.226 * k, 0.793 * k, wall);
    b.box(0, 0.156 * k, 0.41 * k, k * 0.152, 0.316 * k, 0.133, wood);
    b.box(0, 0.718 * k, 0, 0.117 * k, 0.095 * k, 1.012 * k, roof);
    b.box(0.331 * k, 0.714 * k, -k * 0.18, 0.104 * k, 0.382 * k, 0.132 * k, wood);
  }
  lamp(d, s, color = 0xffda8d) {
    const b = this.at(d, 8.647 * s),
      arm = V(s * -2.106, 8.26, 0);
    b.tube(V(0, -0.742, 0), V(0, 7.179, 0), 0.119, steel, 0.068, 6);
    b.tube(V(0, 7.177, 0), arm, 0.08, steel, 0.07, 6);
    b.box(-s * 2.434, 8.229, 0, 1.439, 0.207, 0.446, navy);
    b.box(-s * 2.434, 8.118, 0, 1.206, 0.067, 0.341, this.neon(color, 3.6));
    if (this.id === 2) b.box(0, 4.117, 0.117, 0.093, 2.314, 0.097, this.neon(color));
  }
  banners(d, x, count, col1, col2) {
    for (let i = 0; i < count; i++) {
      const b = this.at(d + i * 7, x),
        h = 5.5 + this.r() * 1.7,
        s = Math.sign(x);
      b.tube(V(0, -0.6, 0), V(0, h, 0), 0.041, steel, 0.033, 5);
      b.face(
        [
          [0, h - 3.7, 0],
          [0, h, 0],
          [s * 1.618, h - 0.512, 0.2],
          [s * 1.367, h - 2.77, -0.2],
        ],
        i % 2 ? col1 : col2
      );
      b.face(
        [
          [0, h - 0.674, 0.031],
          [0, h - 0.386, 0.032],
          [s * 1.609, h - 0.807, 0.23],
          [s * 1.589, h - 1.057, 0.169],
        ],
        ivory
      );
    }
  }
}
function mountains(p) {
  const { w, id, t, r } = p;
  if (id === 5 || id === 2) return;
  const grad = [0x59465f, 0x325558, 0x312856, 0x954631, 0x384e76][id];
  const baseY = [-22, -141, -58, -92, -171][id];
  if (id === 3 || id === 4) {
    const b = new Batch(w.colorMat);
    b.box(0, baseY, 0, 11000, 2, 11000, id === 3 ? 0xe1a157 : 0x579fc3);
    b.finish(w.scene, false, false);
  }
  for (let d = -100; d < t.length + 201; d += 89 + r() * 91) {
    for (const side of [-1, 1]) {
      if (id === 0 && side > 0 && d < 2090) continue;
      const x = (220 + r() * 185) * side,
        b = p.at(d, x, 0, 0, baseY);
      if (!p.clear(d, p.pos, 163)) continue;
      const height = t.height(d) - baseY + 55 + r() * (id === 0 ? 72 : 169),
        radius = 104 + r() * 91;
      // An irregular skyline with a second spur, crags and a broken snow line.
      const sides = 13,
        peak = (r() - 0.5) * radius * 0.52;
      const slope = Array.from({ length: sides }, (_, i) => {
        const a = (i * tau) / sides,
          dx = cos(a) * radius,
          dz = sin(a) * radius;
        const v = (k, y) => [dx * k + peak * (1 - k), height * y, dz * k];
        return [
          v(1, 0),
          v(0.46 + r() * 0.31, 0.49 + r() * 0.15),
          v(0.18 + r() * 0.24, 0.73 + r() * 0.19),
          v(id === 3 ? 0.24 : 0.07, 0.95 + r() * 0.08),
        ];
      });
      for (let i = 0; i < sides; i++) {
        const a = slope[i],
          c = slope[(i + 1) % sides];
        for (let j = 0; j < 3; j++) {
          const rock = j === 2 && (id === 1 || id === 4) ? 0xe1edf7 : grad;
          b.face([a[j], a[j + 1], c[j]], rock);
          b.face([a[j + 1], c[j + 1], c[j]], rock);
        }
        b.face([a[3], c[3], [peak, height, 0]], id === 1 || id === 4 ? 0xfafaff : grad);
      }
    }
  }
}
// Low foliage and stone outcrops break up bare verges only where the route
// actually meets land. Keep these separate from the landmark random stream.
function verges(p) {
  const { id, t } = p;
  if (id === 2 || t.toy) return;
  const r = rand(299 + id),
    colors = [
      [0x436a29, 0x6d8d39, 0xd0a249, 0x31613d],
      [0x305833, 0x5e943b, 0x557536, 0x8da535],
      null,
      [0xb76331, 0x964421, 0xf5b84b, 0xd98d49],
      [0x72a8ce, 0xa3cce7, 0xdaefff, 0xf1f8ff],
    ][id];
  for (let d = -8; d < t.length + 30; d += 4 + r() * 6) {
    if (
      (id === 0 && (d < 615 || (d > 1280 && d < 2090) || d > 2830)) ||
      (id === 1 && d > 2070 && d < 2370) ||
      (id === 3 && t.jump(d) > 0) ||
      (id === 4 && d > 2710 && d < 3480)
    )
      continue;
    const s = id === 0 ? -1 : r() < 0.5 ? 1 : -1;
    const b = p.at(d, s * (11.9 + r() * 6));
    for (let i = 0; i < 4; i++) {
      const k = 0.4 + r(),
        x = r() * 2.6 - 1.3,
        z = r() * 6 - 3;
      b.ball(x, 0.13, z, 1.29 * k, k * (0.46 + r() * 0.84), k * 1.67, colors[Math.floor(4 * r())], 0, 0, r());
      if (id === 4) continue;
      for (let j = 0; j < 5; j++) {
        const a = j * 2.4,
          w = 0.45 + r() * 0.68;
        b.face(
          [
            [x, -0.23, z],
            [x + 0.44 * cos(a), 0.59, z + 0.41 * sin(a)],
            [x + w * cos(a + 0.51), 0.69 + r() * 1.39, z + w * sin(a + 0.51)],
          ],
          colors[(j + i) % 4]
        );
      }
    }
  }
}
export function landmarks(w) {
  const p = new Parcel(w);
  mountains(p);
  terrains[w.track.id](p);
  verges(p);
  p.finish();
}
