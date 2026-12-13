import { T, V, PI, tau, sin, cos, frame, texture, standard } from './kit.js';

const blue = 0x1168cc,
  navy = 0x182b62,
  gold = 0xffb80a,
  red = 0xf12e35,
  aqua = 0x00c2bb,
  cream = 0xffefbf,
  black = 0x252541;
const paints = [red, blue, gold, aqua, cream, 0x9b55ee];
function desk(p) {
  // A cutting mat under the entire course is particularly visible when inverted.
  const map = texture(512, 512, (c) => {
    c.fillStyle = '#206280';
    c.fillRect(0, 0, 512, 512);
    for (let j = 0; j < 32; j++) {
      c.fillStyle = j % 8 ? '#357189' : '#7fa7b9';
      c.fillRect(j * 16, 0, 1, 512);
      c.fillRect(0, j * 16, 512, 1);
    }
    c.strokeStyle = '#90b7bc';
    c.lineWidth = 2;
    c.beginPath();
    c.arc(256, 256, 190, 0, tau);
    c.stroke();
    c.fillStyle = '#f4c960';
    c.font = 'bold 16px monospace';
    c.fillText('1 : 64', 270, 246);
  });
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.repeat.set(29, 29);
  const floor = new T.Mesh(new T.PlaneGeometry(4800, 4800), standard(0xffffff, 0.11, 0.62, { map }));
  floor.rotation.x = -PI / 2;
  floor.position.set(-600, -38, -790);
  floor.receiveShadow = true;
  p.w.scene.add(floor);
}
function block(b, x, y, z, c, w = 4, k = 5, h = 1) {
  b.box(x, y + k * h * 0.5, z, w * k, k * h, k * 2, c);
  for (let j = 0; j < w; j++)
    for (const s of [-1, 1]) {
      const v = V(x + (j - (w - 1) / 2) * k, y + k * h, z + s * 0.5 * k);
      b.tube(v, v.clone().add(V(0, 0.228 * k, 0)), 0.32 * k, c, 0.32 * k, 10);
    }
}
function robot(p, d, x, scale, color) {
  const b = p.at(d, x, 0, -Math.sign(x) * 0.69),
    k = scale;
  b.matrix.scale(V(k, k, k));
  for (const s of [-1, 1]) {
    b.box(s * 2, -2, 0, 3, 9, 3, navy);
    b.box(s * 2, -4, 1, 3.7, 2, 6, red);
    b.tube(V(4 * s, 10, 0), V(s * 7, 9, 0), 1.32, black);
    b.tube(V(7 * s, 9, 0), V(8 * s, 5 + 5 * (s + 1), 0), 1.308, color);
    b.ball(8 * s, 5 + 5 * (s + 1), 0, 1.9, 1.9, 1.9, cream, 1);
    b.box(s * 6, 17, 0, 1.64, 3.44, 3.42, navy);
  }
  b.box(0, 6.8, 0, 9, 10, 6, color);
  b.box(0, 6.85, 3.11, 6.54, 4, 0.416, cream);
  for (let k = 0; k < 4; k++) b.box(k * 1.48 - 2.26, 6.92, 3.39, 0.96, 2.31, 0.18, k === 3 ? red : navy);
  b.box(0, 12.9, 0, 3.3, 4, 2.41, black);
  b.box(0, 17, 0, 11.31, 7.82, 7, color);
  b.box(0, 17, 3.38, 9.8, 5.1, 0.77, black);
  for (const s of [-1, 1]) b.box(s * 2, 17.4, 3.8, 1.215, 2.41, 0.34, p.neon(0x43fcff, 3));
  b.box(0, 15.6, 3.81, 2.73, 0.341, 0.23, cream);
  b.box(0, 22, 0, 0.33, 4, 0.35, black);
  b.ball(0, 24, 0, 1.16, 1.16, 1.16, red, 1);
}
function pencilCup(p, d, x) {
  const b = p.at(d, x),
    r = p.r;
  b.tube(V(0, -38, 0), V(0, 8, 0), 11, blue, 14, 20);
  b.ring(0, 8, 0, 14, 0.75, gold, PI / 2);
  for (let j = 0; j < 12; j++) {
    const a = (tau * j) / 12,
      top = V(22 * cos(a), 28 + r() * 36, 22 * sin(a)),
      v = V(0.31 * cos(a), 1, 0.31 * sin(a));
    b.tube(V(4 * cos(a), -15, 4 * sin(a)), top, 1.99, paints[j % 6], 1.99, 6);
    b.tube(top, top.clone().addScaledVector(v, 4), 1.98, cream, 0.51, 6);
    b.tube(top.clone().addScaledVector(v, 4), top.clone().addScaledVector(v, 5.21), 0.56, black, 0.06, 6);
  }
}
function sprocket(p, d, x, y, r, spin) {
  const f = frame(p.t, d),
    origin = f.at(x, y),
    color = p.choose([blue, gold, aqua, red]);
  p.moving(
    d,
    (b) => {
      b.ring(0, 0, 0, r, r * 0.163, color, 0, 0, 0, 30);
      b.ring(0, 0, 0, r * 0.32, r * 0.11, cream);
      for (let i = 0; i < 16; i++) {
        const a = (i * tau) / 16;
        b.box(r * 1.134 * cos(a), r * 1.134 * sin(a), 0, 0.28 * r, 0.174 * r, 0.254 * r, color, 0, 0, a);
        if (i % 2 === 0)
          b.box(r * 0.613 * cos(a), r * 0.613 * sin(a), 0, 0.698 * r, 0.17 * r, 0.23 * r, color, 0, 0, a);
      }
    },
    (g, t) => {
      g.position.copy(origin);
      g.rotation.set(0, -f.dir + spin * 0.61, t * spin * 0.527, 'YXZ');
    }
  );
}
function launch(p) {
  for (const s of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      const b = p.at(15 + j * 12, 13 * s);
      b.tube(V(0, -7, 0), V(0, 5, 0), 4.36, navy, 4.36, 18);
      for (let k = 0; k < 6; k++) b.ring(0, k * 0.84, 0, 4.37, 0.13, black, PI / 2);
      b.tube(V(0, 5, 0), V(0, 5.728, 0), 3.2, aqua, 3.2, 14);
    }
    const b = p.at(128, 16 * s);
    b.box(0, -1.56, 0, 8, 3, 133, 0xf3bd37);
    for (let j = -32; j <= 32; j++) b.box(-s * 2.33, 0.033, 2 * j, j % 5 ? 1.394 : 3.227, 0.16, 0.193, navy);
  }
  pencilCup(p, 103, -36);
  robot(p, 167, 41, 2.14, red);
  pencilCup(p, 263, 42);
  for (let i = 0; i < 10; i++) {
    const b = p.at(195 + i * 19, i % 2 ? 23 : -22, 0, p.r() * 0.41);
    block(b, 0, -15, 0, p.choose(paints), 4, 4, 3 + p.r() * 3);
  }
  for (const d of [372, 419, 932, 1008]) {
    const b = p.along(d);
    b.ring(0, 2.58, 0, 13.14, 1.712, blue);
    b.ring(0, 2.58, 1.523, 13.147, 0.272, p.neon(0x52ffff, 3));
    for (const s of [-1, 1]) b.box(13 * s, -24, 0, 3, 56, 4, gold);
  }
  // Structural hoops follow the loop normal, leaving a clear line through the crest.
  for (let d = 487; d < 913; d += 23) {
    const b = p.along(d);
    for (const s of [-1, 1]) {
      b.box(9.046 * s, -0.497, 0, 1.62, 2, 4.33, blue);
      b.box(9.22 * s, 0.61, 0, 1.42, 0.371, 3.17, p.neon(0x4eeaff));
    }
    b.box(0, -3, 0, 19, 3, 3, blue);
  }
  sprocket(p, 455, -59, 49, 33, 1);
  sprocket(p, 478, -130, 16, 36, -1);
  sprocket(p, 929, 64, 42, 27, -1);
}
function city(p) {
  const r = p.r;
  for (let i = 0; i < 21; i++) {
    const d = 1085 + i * 23;
    for (const s of [-1, 1]) {
      const x = s * (24 + r() * 14),
        b = p.at(d, x, 0, 0, -38),
        y = p.t.height(d) + 38,
        n = Math.floor(r() * 4) + 2;
      block(b, 0, 0, 0, p.choose(paints), 3, 6, y / 6);
      for (let j = 0; j < n; j++)
        block(b, (r() - 0.5) * 2, y + j * 7, 0, paints[(i + 2 * j + (s + 1)) % 6], 3, 6, 1.07);
      if (i % 4 === 0) robot(p, d, s * 65, 2.817, p.choose(paints));
    }
  }
  for (const d of [1108, 1308, 1494]) {
    const b = p.at(d);
    for (const s of [-1, 1]) block(b, 11.76 * s, -6, 0, blue, 1, 4, 4.39);
    block(b, 0, 11.31, 0, gold, 7, 4);
    b.box(0, 13.31, 4.09, 12, 3.01, 0.191, p.logo('BRICK CITY', '#fffada', '#dc3620'));
  }
}
function orbit(p) {
  const b = p.at(1855, 84, 0, 0, -38);
  b.tube(V(), V(0, 115, 0), 25, blue, 21, 12);
  for (let i = 0; i < 6; i++) b.ring(0, 12 + i * 17, 0, 25 - i * 0.69, 1.66, i % 2 ? aqua : gold, PI / 2);
  // Oversized tin rocket at the heart of the helix.
  b.tube(V(0, 110, 0), V(0, 161, 0), 15, cream, 14.51, 24);
  b.tube(V(0, 161, 0), V(0, 195, 0), 14.6, red, 0.42, 24);
  for (let j = 0; j < 4; j++) {
    const a = (j * PI) / 2,
      dx = sin(a),
      dz = cos(a);
    b.ring(15 * dx, 143, 15 * dz, 5.46, 1.42, gold, 0, a);
    b.ball(15 * dx, 143, 15 * dz, 5.14, 5.14, 5.14, blue, 1);
    b.face(
      [
        [10 * dx, 132, 10 * dz],
        [28 * dx, 110, 28 * dz],
        [29 * dx, 98, 29 * dz],
        [11 * dx, 109, 11 * dz],
      ],
      red
    );
  }
  const centre = V(0, 164, 0).applyMatrix4(b.matrix);
  p.moving(
    1870,
    (b) => {
      for (let j = 0; j < 4; j++) {
        const a = (tau * j) / 4,
          x = 46 * cos(a),
          z = 46 * sin(a),
          y = j * 18 - 24;
        b.ball(x, y, z, 8, 8, 8, paints[j], 2);
        b.ring(x, y, z, 12, 1.13, gold, PI / 2 + 0.227, 0, 0.3);
      }
    },
    (g, t) => {
      g.position.copy(centre);
      g.rotation.y = t * 0.28;
    }
  );
  for (let d = 1614; d < 2180; d += 32) {
    const b = p.along(d);
    b.box(-9, 1.142, 0, 0.65, 5.67, 0.81, blue);
    b.ball(-9, 4, 0, 1.54, 1.54, 1.54, p.neon(0xffff45), 1);
  }
}
function fly(p) {
  // A staggered chain of glowing hoops is centred on the ballistic path, not the road below.
  for (const d of [2559, 2591, 2623]) {
    const f = frame(p.t, d),
      point = f.at(0, p.t.jump(d) + 0.9);
    p.moving(
      d,
      (b) => {
        b.ring(0, 0, 0, 11.92, 1.23, red);
        b.ring(0, 0, 0.63, 11, 1.06, p.neon(0xff6508, 3.46));
        b.ring(0, 0, 1.291, 10.66, 0.346, p.neon(0xffef5a, 3.94));
        for (let i = 0; i < 46; i++) {
          const a = (tau * i) / 46,
            h = 14 + 4 * p.r();
          b.face(
            [
              [12 * cos(a - 0.123), 12 * sin(a - 0.123), 0],
              [12 * cos(a + 0.12), 12 * sin(a + 0.12), 0],
              [h * cos(a + 0.164), h * sin(a + 0.164), 0.41],
            ],
            p.neon(i % 2 ? 0xff3721 : 0xffac27, 2.1)
          );
        }
      },
      (g, t) => {
        g.position.copy(point);
        g.quaternion.copy(f.q);
        g.rotateZ(t * 1.8);
      }
    );
  }
  for (const d of [2297, 2496, 2683, 2848, 2974]) {
    const f = frame(p.t, d),
      s = d % 2 ? 1 : -1;
    const b = p.at(d, 46 * s),
      origin = p.pos.clone().add(V(0, 11, 0));
    b.box(0, -67, 0, 5, 137, 6, navy);
    b.ring(0, 11, 0, 26, 2.31, aqua, 0, -s * 0.59);
    b.ring(0, 11, 0, 22, 0.66, gold, 0, -s * 0.59);
    p.moving(
      d,
      (b) => {
        b.ball(0, 0, 0, 5, 5, 5, gold, 1);
        for (let i = 0; i < 5; i++) {
          const a = (tau * i) / 5;
          b.ball(11 * cos(a), 11 * sin(a), 0, 10.65, 3.657, 1.56, blue, 1, 0, 0.21, a - 0.21);
        }
      },
      (g, t) => {
        g.position.copy(origin);
        g.rotation.set(0, -f.dir - s * 0.59, t * 2.6, 'YXZ');
      }
    );
  }
  for (let i = 0; i < 21; i++) {
    const d = 3053 + i * 19,
      b = p.along(d),
      circ = i % 4 ? blue : gold;
    b.ring(0, 0, 0, 14.83, 1.23, circ);
    b.ring(0, 0, 1.17, 14.79, 0.19, p.neon(i % 3 ? 0x36eeff : 0xffdd14, 3));
    for (const s of [-1, 1]) b.box(s * 11.23, 0, 0, 6.36, 1.77, 1.76, circ);
    if (i < 20)
      for (const s of [-1, 1])
        p.sweep(
          d,
          d + 19,
          [
            [13 * s, -1.1],
            [13 * s, 1.1],
          ],
          [s > 0 ? gold : aqua]
        );
  }
}
function trophy(p, d, x, k) {
  const b = p.at(d, x);
  b.matrix.scale(V(k, k, k));
  b.box(0, -9, 0, 14, 19, 14, navy);
  b.box(0, 0.83, 0, 14.4, 0.97, 14.6, red);
  b.tube(V(0, 1, 0), V(0, 3, 0), 5, gold, 3, 18);
  b.tube(V(0, 3, 0), V(0, 7, 0), 1.321, gold, 1.49, 12);
  b.tube(V(0, 6, 0), V(0, 14, 0), 1.75, gold, 6.63, 24);
  b.ring(0, 14, 0, 6.53, 0.41, cream, PI / 2);
  for (const s of [-1, 1]) b.ring(s * 6, 11.1, 0, 3.12, 0.62, gold);
}
function podium(p) {
  for (let j = 0; j < 10; j++) {
    const s = j % 2 ? 1 : -1,
      d = 3515 + j * 51;
    if (j % 3 === 0) robot(p, d, 38 * s, 1.87, paints[j % 6]);
    else trophy(p, d, 32 * s, 1.2 + (j % 3) * 0.42);
    const b = p.at(d, -28 * s, 0, 0.23);
    block(b, 0, -15, 0, p.choose(paints), 5, 6, 3 + (j % 4));
  }
  for (const s of [-1, 1]) {
    p.banners(4016, s * 9.72, 33, red, gold);
    for (let j = 0; j < 8; j++) {
      const b = p.at(4040 + j * 32, 24 * s);
      b.box(0, -25, 0, 17.7, 51, 32, navy);
      b.box(0, 7, 0, 17.7, 1.2, 32, blue);
      b.box(6 * s, 3, 0, 2, 9, 32, blue);
      for (let k = 0; k < 8; k++)
        for (let l = 0; l < 2; l++)
          b.box(-s * 8.64, 8.8 + 2.1 * l, 14 - k * 4, 1.3, 2.13, 4.08, (l + k + j) % 2 ? cream : black);
      if (j % 2 === 1) trophy(p, 4040 + j * 32, 25 * s, 1.29);
    }
  }
  trophy(p, 4372, 0, 3.26);
}
export function workshop(p) {
  desk(p);
  launch(p);
  city(p);
  orbit(p);
  fly(p);
  podium(p);
  for (let d = 0; d < 4410; d += 43 + p.r() * 29) {
    const s = p.r() < 0.5 ? -1 : 1,
      x = s * (104 + p.r() * 114),
      b = p.at(d, x, 0, p.r() * 0.7, -38);
    if (!p.clear(d, p.pos, 42)) continue;
    const count = 2 + Math.floor(p.r() * 6);
    for (let i = 0; i < count; i++) block(b, 0, 17 * i, 0, p.choose(paints), 3, 16);
  }
}
