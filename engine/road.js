import { T, V, tau, sin, cos, rand, frame, Batch, standard, basic, texture, lerp, clamp } from './kit.js';
function asphalt(w) {
  const { id, toy } = w.track,
    r = rand(135 + id);
  const map = texture(1024, 1024, (c, width, height) => {
    const base = [
      [69, 69, 82],
      [68, 79, 85],
      [40, 44, 64],
      [99, 77, 74],
      [83, 108, 133],
      [255, 104, 12],
    ][id];
    const data = c.createImageData(width, height),
      d = data.data;
    const track = [145, 303, 436, 588, 721, 879];
    for (let x = 0; x < width; x++) {
      const tire = track.reduce((s, t) => s + Math.max(0, 1 - Math.abs(x - t) / 54) ** 1.6, 0);
      const mark = r() * 5 - tire * (toy ? 9 : 17) - Math.max(0, Math.abs(x - 512) - 383) * 0.13;
      for (let y = 0; y < height; y++) {
        const k = 4 * (y * width + x),
          a = (r() + r() - 1) * (toy ? 11 : 46) + mark + sin(y * 0.11 + x * 0.114) * 1.1;
        for (let i = 0; i < 3; i++) d[k + i] = base[i] + a;
        d[k + 3] = 255;
      }
    }
    c.putImageData(data, 0, 0);
    if (!toy) {
      for (let i = 0; i < 290; i++) {
        c.fillStyle = r() < 0.5 ? '#fff9df14' : '#030c2526';
        c.fillRect(r() * 1024, r() * 1024, 1 + r() * 2, 6 + r() * 163);
      }
      for (const x of [382, 725]) {
        c.beginPath();
        c.moveTo(x, 0);
        c.bezierCurveTo(x - 3, 287, x + 117, 550, x + 34, 1024);
        c.lineWidth = 12;
        c.strokeStyle = '#10112723';
        c.stroke();
      }
      for (const x of [374, 650]) {
        c.fillStyle = id === 4 ? '#f8d890' : '#fff7d9';
        c.fillRect(x - 5, 0, 10, 226);
        c.fillRect(x - 5, 512, 10, 226);
      }
      for (const x of [117, 905]) {
        c.fillStyle = '#fff8dd';
        c.fillRect(x - 6, 0, 12, 1024);
        c.fillStyle = '#ffae41';
        c.fillRect(x < 512 ? x - 21 : x + 16, 0, 4, 1024);
      }
      for (let i = 0; i < 2700; i++) {
        c.fillStyle = '#14162955';
        c.fillRect(r() * 1024, r() * 1024, r() * 3, r() * 4);
      }
      if (id === 2) {
        for (const x of [106, 894]) {
          const g = c.createLinearGradient(x - 126, 0, x + 126, 0);
          g.addColorStop(0, '#15183900');
          g.addColorStop(0.5, x < 500 ? '#59e9fb5d' : '#ff218665');
          g.addColorStop(1, '#15213500');
          c.fillStyle = g;
          c.fillRect(x - 126, 0, 252, 1024);
        }
      }
    } else {
      for (const x of [49, 72, 944, 967]) {
        c.fillStyle = '#ffde6c';
        c.fillRect(x, 0, 9, 1024);
      }
      for (const x of [307, 717]) {
        c.fillStyle = '#ba4315';
        c.fillRect(x, 0, 4, 1024);
        c.fillStyle = '#ffb144';
        c.fillRect(x + 4, 0, 3, 1024);
      }
      c.fillStyle = '#8c241439';
      c.fillRect(0, 0, 1024, 6);
      c.fillStyle = '#ffbb49';
      c.fillRect(0, 7, 1024, 4);
      for (let i = 0; i < 2; i++) {
        const dy = 490 + i * 119;
        c.beginPath();
        c.moveTo(398, dy + 44);
        c.lineTo(512, dy - 53);
        c.lineTo(626, dy + 44);
        c.lineWidth = 25;
        c.strokeStyle = '#ffca4699';
        c.stroke();
      }
    }
  });
  map.wrapT = T.RepeatWrapping;
  map.wrapS = T.RepeatWrapping;
  return standard(0xffffff, id === 2 ? 0.32 : 0.08, toy ? 0.32 : id === 2 ? 0.29 : 0.83, {
    map,
    envMapIntensity: id === 2 ? 0.46 : toy ? 0.4 : 0.135,
  });
}
export function sign(text, color = '#ff6a21', w = 1024, h = 160) {
  return basic(
    0xffffff,
    texture(w, h, (c) => {
      c.fillStyle = '#101529';
      c.fillRect(0, 0, w, h);
      c.fillStyle = color;
      c.fillRect(0, 0, w, h * 0.057);
      c.fillRect(0, h * 0.935, w, h * 0.065);
      c.font = `italic 1000 ${h * 0.596}px Arial, sans-serif`;
      c.fillStyle = '#fff9e4';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(text, w * 0.5, h * 0.562, w * 0.714);
      const s = h * 0.232;
      for (const x of [s, w - s * 5])
        for (let i = 0; i < 4; i++)
          for (let j = 0; j < 3; j++) {
            if ((i + j) % 2 === 0) c.fillRect(x + i * s, h * 0.148 + s * j, s, s);
          }
    })
  );
}
function arrow(color) {
  return basic(
    white(),
    texture(256, 256, (c) => {
      c.fillStyle = '#131625';
      c.fillRect(0, 0, 256, 256);
      c.strokeStyle = color;
      c.lineWidth = 9;
      c.strokeRect(4, 4, 248, 248);
      c.beginPath();
      c.moveTo(79, 35);
      c.lineTo(172, 128);
      c.lineTo(79, 221);
      c.strokeStyle = color;
      c.lineWidth = 64;
      c.stroke();
    })
  );
}
const white = () => 0xffffff;
function boostMap() {
  return basic(
    0xffffff,
    texture(256, 512, (c) => {
      c.fillStyle = '#0975c4';
      c.fillRect(0, 0, 256, 512);
      c.strokeStyle = '#61ffff';
      c.lineWidth = 13;
      c.strokeRect(3, 3, 250, 506);
      for (let i = 0; i < 4; i++) {
        c.beginPath();
        c.moveTo(28, 117 + i * 119);
        c.lineTo(128, 38 + i * 119);
        c.lineTo(228, 117 + i * 119);
        c.lineWidth = 32;
        c.strokeStyle = '#e8ffff';
        c.stroke();
      }
    })
  );
}
function roadSign(b, f, label, color) {
  b.anchor(f.o, f.q);
  for (const side of [-1, 1]) {
    b.box(8.679 * side, 3.88, 0, 0.634, 7.76, 0.856, 0x202844);
    b.box(8.661 * side, 3.44, 0.435, 0.31, 6.86, 0.112, color);
    b.box(8.647 * side, 0.87, 0, 1.04, 1.74, 1.56, 0x283148);
    for (let i = 0; i < 4; i++)
      b.box(8.65 * side, 0.17 + i * 0.39, 0.794, 0.98, 0.16, 0.023, color, 0, 0, -side * 0.23);
  }
  b.box(0, 7.282, 0, 18.091, 2.21, 0.88, 0x111827);
  b.box(0, 7.282, 0.46, 18.06, 2.18, 0.057, label);
  b.face(
    [
      [-9, 6.2, -0.47],
      [9, 6.2, -0.47],
      [9, 8.36, -0.47],
      [-9, 8.36, -0.47],
    ],
    label,
    [
      [1, 0],
      [0, 0],
      [0, 1],
      [1, 1],
    ]
  );
  for (let j = -4; j <= 4; j++) b.box(j * 1.78, 6.174, 0.126, 0.92, 0.103, 0.53, color);
}
// Height of the local verge. Coastline, mountain bench, gullies and snow banks
// have different cross-sections. Buildings and vegetation use the same profile.
export function shelf(id, d, s, x) {
  const u = Math.max(0, x - 8.3),
    v = clamp(u / 30),
    n = sin(d * 0.063 + x * 0.12) * 0.37 + sin(d * 0.022 - x * 0.15) * 0.46 + sin(d * 0.0094) * 0.42;
  if (id === 0) {
    if (d >= 1340 && d <= 2080) return -u * 1.8;
    return s === 1 ? -u * 0.27 : d > 2020 && d < 2850 ? v * (14 + 9 * n) : v * (1.8 + n);
  }
  if (id === 1) {
    const terrace = clamp(Math.min(d - 2580, 3480 - d) / 75);
    const slope = s * lerp(clamp(6 * (sin(d * 0.00485) - 0.1), -1, 1), -1, terrace);
    return v * (3 + 13 * slope + (7 + slope) * n) + Math.max(0, u - 36) * (0.11 + 0.54 * slope);
  }
  if (id === 2) return -Math.min(3, u * 0.29);
  if (id === 3) return v * (n * 7 - 2) + (d > 1210 && d < 1810 ? Math.min(12, u * 0.41) : 0);
  if (id === 4 && d > 2720 && d < 3480) return -Math.min(1.6, u * 0.35);
  if (id === 4) return v * ((s > 0 ? 3 : 7) + n * 8) + Math.max(0, u - 40) * 0.23;
  return 0;
}
function ground(b, t, d, a, z, ice) {
  const id = t.id;
  if (t.toy) return;
  const shade = [0xc59e7b, 0x597546, 0x24253c, 0xcb7a42, 0xd5ecff][id];
  const dirt = [0x916855, 0x588446, 0x524058, 0xb45d32, 0x94b2d8][id];
  for (let s of [-1, 1]) {
    const span =
      id === 2 && d > 1900
        ? [8.2, 10.25]
        : id === 0 && s === 1
          ? [8.2, 13, 22, 41]
          : [8.2, 12, 18, 31, 49, 76, 112];
    if (id === 0 && d > 1342 && d < 2080) continue;
    if (id === 1 && d > 2100 && d < 2350) continue;
    if (id === 3 && t.jump(d) > 3.4) continue;
    const at = (f, i, x) => V(f.x + cos(f.dir) * s * x, f.y - 0.32 + shelf(id, i, s, x), f.z + sin(f.dir) * s * x);
    for (let j = 1; j < span.length; j++) {
      const l = span[j - 1],
        r = span[j];
      const col = new T.Color(shade).lerp(new T.Color(dirt), 0.44 + 0.38 * sin(d * 0.024 + j * 0.72));
      if (id === 0 && s > 0) col.set(0xd7b47d);
      const corners = [at(a, d, l), at(a, d, r), at(z, d + 4, r), at(z, d + 4, l)];
      if (ice && d > 2720 && d < 3480) {
        b.face(corners, ice, [
          [l / 32, d / 32],
          [r / 32, d / 32],
          [r / 32, (d + 4) / 32],
          [l / 32, (d + 4) / 32],
        ]);
      } else b.face(corners, col);
      // Close off the exposed cross-sections of the gorge. From the bridge the
      // far ledge is visible from below, including the verge below the pines.
      if (id === 1 && (d === 2100 || d === 2352)) {
        const edge = d === 2100 ? corners.slice(2) : corners.slice(0, 2);
        b.face([...edge, edge[1].clone().add(V(0, -210, 0)), edge[0].clone().add(V(0, -210, 0))], 0x52605d);
      }
      if (j === span.length - 1 && id === 1) {
        b.face(
          [corners[1], corners[2], corners[2].clone().add(V(0, -240, 0)), corners[1].clone().add(V(0, -240, 0))],
          0x485a56
        );
      }
    }
  }
}
function lakeIce() {
  const r = rand(406),
    map = texture(512, 512, (c) => {
      c.fillStyle = '#4487ae';
      c.fillRect(0, 0, 512, 512);
      for (let j = 0; j < 135; j++) {
        const x = r() * 512,
          y = r() * 512;
        c.fillStyle = '#8eeaff19';
        c.beginPath();
        c.ellipse(x, y, r() * 46, r() * 12, r(), 0, tau);
        c.fill();
      }
      for (let j = 0; j < 28; j++) {
        let x = r() * 512,
          y = r() * 512;
        c.beginPath();
        c.moveTo(x, y);
        for (let k = 0; k < 7; k++) {
          x += r() * 41 - 14;
          y += r() * 42 - 29;
          c.lineTo(x, y);
        }
        c.strokeStyle = j % 3 ? '#9ff6ff66' : '#b3fdffaa';
        c.lineWidth = 0.37 + r() * 1.76;
        c.stroke();
      }
    });
  map.wrapS = map.wrapT = T.RepeatWrapping;
  return standard(0xffffff, 0.27, 0.16, { map, envMapIntensity: 0.73 });
}
function pierClear(t, d, f) {
  return t.points.every(
    ([x, z], j) => Math.abs(j * 8 - d) < 70 || t.height(j * 8) > f.y || (x - f.x) ** 2 + (z - f.z) ** 2 > 18 ** 2
  );
}
export function roads(w) {
  const t = w.track,
    id = t.id,
    trackMat = asphalt(w),
    padMat = boostMap(),
    toy = t.toy;
  const ice = id === 4 ? lakeIce() : null;
  const gateAccent = w.bulb(id === 2 ? 0x32efff : 0xff7c1d),
    safety = arrow(id === 2 ? '#65ffff' : '#ffb128');
  const edge = toy ? 0xff7312 : id === 4 ? 0x9acfff : 0xff4324;
  const gates = [0, Math.round(t.length / 3), Math.round((2 * t.length) / 3), t.length];
  const labels = ['COAST RUSH', 'SECTOR  02', 'SECTOR  03', 'FINISH'];
  const bars = id === 2 ? [w.bulb(0x16f5ff), w.bulb(0xff1b78)] : toy ? [0xffce28, 0xffce28] : [0xd5d8d8, 0xd5d8d8];
  const board = new Batch(w.colorMat);
  gates.forEach((d, i) =>
    roadSign(board, frame(t, i ? d : 61), sign(labels[i], id === 2 ? '#f12587' : '#ff6b18'), gateAccent)
  );
  for (const pad of t.pads) {
    const half = pad.wide ? 7.47 : 1.39,
      x = pad.x * 6.6;
    for (let j = 0; j < 5; j++) {
      const a = frame(t, pad.z + j * 2),
        b = frame(t, pad.z + (j + 1) * 2);
      board
        .anchor()
        .face([a.at(x - half, 0.04), a.at(x + half, 0.04), b.at(x + half, 0.04), b.at(x - half, 0.04)], padMat, [
          [0, j * 0.2],
          [1, j * 0.2],
          [1, (j + 1) * 0.2],
          [0, (j + 1) * 0.2],
        ]);
    }
  }
  for (const d of [0, t.length]) {
    const f = frame(t, d);
    board.anchor(f.o, f.q);
    for (let i = 0; i < 26; i++)
      for (let j = 0; j < 3; j++)
        board.box((i - 12.5) * 0.56, 0.013, (j - 1) * 0.56, 0.562, 0.019, 0.563, (i + j) % 2 ? 0xfcfbf2 : 0x15151b);
  }
  board.finish(w.scene);
  for (let lo = -120; lo < t.length + 180; lo += 120) {
    const b = new Batch(w.colorMat);
    for (let d = lo; d < lo + 120; d += 2) {
      const f = frame(t, d),
        a = frame(t, d + 2),
        curve = t.curve(d);
      b.anchor();
      if (d % 4 === 0) ground(b, t, d, f, frame(t, d + 4), ice);
      const y0 = t.jump(d),
        y1 = t.jump(d + 2);
      if (t.airborne(d + 1)) continue;
      function span(x, y, r, h, mat, uv) {
        b.face([f.at(x, y + y0), f.at(r, h + y0), a.at(r, h + y1), a.at(x, y + y1)], mat, uv);
      }
      span(-8.36, 0, 8.36, 0, trackMat, [
        [0, d / 22],
        [1, d / 22],
        [1, (d + 2) / 22],
        [0, (d + 2) / 22],
      ]);
      span(8.41, -0.62, -8.41, -0.62, toy ? 0xc74413 : 0x555065);
      for (let s of [-1, 1]) {
        const hi = toy ? 0.684 : 1.019,
          inner = s * 8.218,
          outer = s * 8.564;
        const paint = toy ? 0xff6711 : id === 2 ? 0x24233c : id === 3 ? 0x904524 : 0x646474;
        if (!toy) {
          span(6.692 * s, 0.019, 7.453 * s, 0.03, Math.floor(d / 4) % 2 ? edge : 0xf0ebe3);
          span(7.453 * s, 0.017, 8.22 * s, 0.02, 0x343744);
        }
        span(inner, -0.028, inner, hi, paint);
        span(inner, hi, outer, hi, bars[s > 0 ? 1 : 0]);
        span(outer, hi, outer, -0.62, paint);
        span(outer, -0.62, inner, -0.62, paint);
        span(inner - s * 0.012, hi - 0.185, inner - s * 0.012, hi - 0.08, bars[s > 0 ? 1 : 0]);
        if (!toy) span(inner - s * 0.01, 0.07, inner - s * 0.01, 0.253, 0x242536);
        if (d % 12 === 0) {
          b.anchor(f.o, f.q);
          if (!toy) {
            b.box(s * 8.187, 0.682 + y0, 0, 0.117, 0.84, 0.137, 0x343547);
            b.box(s * 8.161, 1.067 + y0, 0, 0.139, 0.172, 0.232, gateAccent);
          }
          if (Math.abs(curve) > 0.61 && curve * s < 0 && d % 24 === 0 && d < t.length - 3) {
            b.box(s * 8.598, 1.41, 0, 0.114, 1.94, 0.159, 0x33374a);
            const signX = s * 8.57;
            b.face(
              [
                [signX - 1, 1.514, 0.25],
                [signX + 1, 1.514, 0.25],
                [signX + 1, 3.522, 0.25],
                [signX - 1, 3.522, 0.25],
              ],
              safety,
              s === 1
                ? [
                    [1, 0],
                    [0, 0],
                    [0, 1],
                    [1, 1],
                  ]
                : undefined
            );
          }
          b.anchor();
        }
        if (toy && s > 0 && d % 8 === 0) {
          b.anchor(f.o, f.q);
          b.box(0, -0.567, 0, 17.44, 0.436, 0.754, 0x1977c8);
          b.anchor();
        }
      }
    }
    const group = b.finish(w.scene);
    w.chunks.push([lo + 60, group]);
  }
  piers(w);
}
// Foundations are plumb but the crossbeam follows the banked deck. A horizontal
// beam would stick up through one side of the track in banked corners.
export function piers(w) {
  const t = w.track,
    { id, toy } = t;
  if (id === 3 || id === 4) return;
  for (let lo = 0; lo < t.length + 175; lo += 128) {
    const b = new Batch(w.colorMat);
    for (let d = lo; d < lo + 128; d += 32) {
      if (id === 1 && (d < 2050 || d > 2400)) continue;
      const f = frame(t, d);
      if (['roll', 'loop', 'jump'].includes(f.kind) || !pierClear(t, d, f)) continue;
      const h = f.y + (toy ? 38 : id === 1 ? 240 : 19);
      b.anchor(f.o, -f.dir).box(
        0,
        -(h + 1.15) / 2,
        0,
        toy ? 2.81 : 3.68,
        h - 1.15,
        2.54,
        toy ? 0x1164b1 : 0x777185
      );
      b.anchor(f.o, f.q).box(0, -1.106, 0, 15, 1.066, 2.3, toy ? 0x175fbb : 0x6d6974);
      if (toy)
        for (const s of [-1, 1]) b.anchor().tube(f.o.clone().add(V(0, -10, 0)), f.at(s * 7, -1.38), 0.65, 0x3fc3f7);
    }
    if (b.groups.size) w.chunks.push([lo + 64, b.finish(w.scene)]);
  }
}
