// Original illustrated panoramas for the menu. Race scenes use the WebGL engine.
const Scenery = (() => {
  const skyRamps = [
    ['#14567d', '#289cbd', '#77cfcd', '#fbd49c', '#ff9561', '#fa6952'],
    ['#18559c', '#338ed5', '#68b7eb', '#a1dff7', '#ffe8c2', '#ffc6ad'],
    ['#080f32', '#1b235c', '#573476', '#bc5499', '#fd867a', '#ff998a'],
  ];
  function random(seed) {
    return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  }
  function poly(c, points, paint) {
    c.fillStyle = paint;
    c.beginPath();
    c.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
    c.closePath();
    c.fill();
  }
  function line(c, x, y, a, b, col, w = 1) {
    c.beginPath();
    c.strokeStyle = col;
    c.lineWidth = w;
    c.moveTo(x, y);
    c.lineTo(a, b);
    c.stroke();
  }
  function grad(c, y1, y2, cols, x1 = 0, x2 = 0) {
    const g = c.createLinearGradient(x1, y1, x2, y2);
    cols.forEach((v, i) => g.addColorStop(i / (cols.length - 1), v));
    return g;
  }
  function glow(c, x, y, r, col) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col);
    g.addColorStop(1, col.slice(0, 7) + '00');
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function noise(n) {
    const i = Math.floor(n),
      f = n - i;
    const v = (k) => {
      let t = Math.sin(k * 12.9898) * 43758.545;
      return 2 * (t - Math.floor(t)) - 1;
    };
    return v(i) * (1 - f) + v(i + 1) * f;
  }
  function cloud(c, x, y, width, height, mode, r) {
    const light = ['#ffe3a2', '#fff8e3', '#ed87a7'][mode];
    const ref = mode === 0 ? (y > 305 ? '#ff9867' : '#ffb27d') : mode === 1 ? '#bcdef3' : '#983e83';
    const dark = mode === 0 ? (y > 300 ? '#f78369' : '#f29679') : mode === 1 ? '#99c6ec' : '#42296d';
    const s = r() * 160;
    const form = [];
    for (let i = 0; i <= 140; i++) {
      const f = i / 140,
        curve = Math.sin(f * Math.PI);
      const n =
        1 +
        0.48 * noise(s + f * 5) +
        0.25 * noise(s + f * 14) +
        0.1 * noise(s + f * 38) +
        0.045 * noise(s + f * 99);
      form.push([x + width * f, curve * n]);
    }
    for (let layer = 0; layer < 3; layer++) {
      let pts = [x + width * 1.18, y + 1, x - width * 0.1, y + 2];
      for (let i = 0; i < form.length; i++) {
        let [px, v] = form[i];
        pts.push(px + v * height * 0.36, y - v * height * (1 - 0.21 * layer) + layer * (1 + 0.7 * noise(i * 3)));
      }
      poly(c, pts, layer === 0 ? light : layer === 1 ? ref : grad(c, y - height, y, [dark, ref]));
    }
    for (let i = 0; i < 55; i++) {
      const px = x + r() * width,
        py = y + (r() - 0.55) * height * 0.34,
        dx = r() ** 3 * width * 0.38;
      poly(c, [px, py, px + dx, py - r() * 2, px - dx * 0.5, py + r() * 3], r() < 0.55 ? light : ref);
    }
  }
  function sky(c, mode = 0, sunX = 1194, sunY = 338, rad = 87, aspect = 1) {
    const r = random(31 + mode * 301);
    c.fillStyle = grad(c, 0, 476, skyRamps[mode]);
    c.fillRect(0, 0, 1600, 520);
    if (mode === 2) {
      for (let i = 0; i < 420; i++) {
        const x = r() * 1600,
          y = r() * 288;
        c.fillStyle = `rgba(227,241,255,${r()})`;
        c.fillRect(x, y, 1 + r(), 2);
        if (r() > 0.963) glow(c, x, y, 7, '#bfedff99');
      }
    }
    c.save();
    c.translate(sunX, sunY);
    c.scale(1, aspect);
    if (mode === 0) {
      glow(c, 0, 0, 620, '#ffc962ae');
      glow(c, 0, 0, 280, '#ffce49cf');
      glow(c, 0, 0, 160, '#ffee82');
    } else glow(c, 0, 0, rad * 4, mode === 2 ? '#ff69c775' : '#ffeeaeb0');
    c.beginPath();
    c.arc(0, 0, rad, 0, Math.PI * 2);
    c.fillStyle = grad(c, -rad, rad, mode === 2 ? ['#ffe8dd', '#fb78be'] : ['#ffffed', '#ffffee', '#fff497']);
    c.fill();
    c.restore();
    // High-altitude streaks
    for (let i = 0; i < 85; i++) {
      const x = r() * 1900 - 180,
        y = r() * 385 + 15,
        w = r() ** 2 * 240,
        tilt = (880 - x) * w * 0.00012;
      poly(
        c,
        [x, y, x + w * 0.65, y + tilt * 0.62 - r() * 4, x + w, y + tilt],
        mode === 2 ? '#ff96c817' : y > 222 ? '#fff5bd5a' : '#fffede3a'
      );
    }
    c.save();
    for (const [x, y, w, h, alpha] of [
      [-30, 119, 460, 55, 0.75],
      [325, 191, 390, 37, 0.82],
      [584, 108, 235, 9, 0.56],
      [775, 228, 275, 16, 0.73],
      [1365, 91, 370, 38, 0.76],
      [1175, 203, 460, 24, 0.78],
      [1297, 272, 429, 57, 1],
      [885, 293, 268, 8, 0.68],
      [346, 293, 430, 68, 1],
      [635, 325, 371, 57, 0.94],
      [810, 348, 239, 10, 0.75],
      [1270, 363, 410, 31, 0.9],
      [870, 381, 325, 8, 0.8],
      [-37, 332, 414, 60, 1],
    ]) {
      c.globalAlpha = mode === 1 ? alpha : alpha * 0.92;
      cloud(c, x, y, w, h, mode, r);
    }
    c.restore();
    if (mode === 0) {
      glow(c, sunX, sunY, 221, '#fff38230');
      glow(c, sunX, sunY + 134, 344, '#ff8f3430');
    }
  }
  function mountains(c, x, y, width, h, seed, paint, snow = false) {
    let p = [x, y + 40];
    let lastY = y;
    for (let i = 0; i <= width; i += 2) {
      let a =
        0.53 +
        0.28 * noise(seed + i / 158) +
        0.17 * noise(i / 52 + seed) * 1.1 +
        0.045 * noise(i / 13) +
        0.017 * noise(i / 3);
      let py = y - a * h;
      if (snow) py -= Math.max(0, 1 - Math.abs(width * 0.54 - i) / 375) ** 1.7 * 158;
      p.push(x + i, py);
      lastY = py;
    }
    p.push(x + width, y + 40);
    poly(c, p, paint);
    if (snow) {
      let flakes = [];
      for (let i = 2; i < p.length - 2; i += 2) {
        if (p[i + 1] < y - h * 1.09) {
          flakes.push(p[i], p[i + 1]);
        }
      }
      const len = flakes.length;
      for (let i = len - 2; i >= 0; i -= 2)
        flakes.push(flakes[i], y - h * 1.02 + 29 * noise(i / 17) + 12 * noise(i / 3));
      if (len) poly(c, flakes, '#fff7ea');
    }
  }
  function city(c, x, y, width, maxH, mode, far = false, seed = 34) {
    const r = random(seed);
    const night = mode === 2;
    const paint = night ? (far ? '#61376b' : '#282455') : far ? '#c87670' : '#6d516b';
    const body = grad(c, y - maxH, y, [paint, night ? '#39245b' : far ? '#e89173' : '#b86869']);
    for (let px = x; px < x + width; ) {
      let w = 9 + r() * 26,
        h = (0.12 + r() ** 2 * 0.85) * maxH * (0.4 + 0.6 * Math.sin(((px - x) / width) * Math.PI));
      c.fillStyle = body;
      c.fillRect(px, y - h, w, h);
      c.fillRect(px + w * 0.25, y - h - 4, w * 0.65, 4);
      if (r() > 0.59) c.fillRect(px + w * 0.5, y - h - 11, 1, 11);
      c.fillStyle = night ? '#10173596' : '#36254d44';
      c.fillRect(px, y - h, w * 0.71, h);
      c.fillStyle = night ? '#e86db970' : '#ffab6659';
      c.fillRect(px + w * 0.93, y - h, 1, h);
      if (!far && night && r() > 0.6) {
        c.fillStyle = r() < 0.6 ? '#ff629f' : '#73d9f1';
        c.fillRect(px + 3, y - h - 1, w * 0.76, 2);
        glow(c, px + w * 0.45, y - h, w, c.fillStyle + '4f');
      }
      for (let j = 5; j < h - 1; j += 5)
        for (let k = 3; k < w - 2; k += 4) {
          if (r() > 0.64) {
            c.fillStyle = night ? (r() > 0.45 ? '#ffc370bf' : '#76baffbc') : '#ffc28577';
            c.fillRect(px + k, y - h + j, r() * 2 + 1, 1.5);
          }
        }
      px += w * (0.65 + r() * 0.5);
    }
  }
  function tower(c, x, y, h, m) {
    c.save();
    c.translate(x, y);
    c.scale(h / 170, h / 170);
    const col = m === 2 ? '#101635' : '#895063';
    poly(c, [-12, 0, -6, -120, -2, -123, 0, -170, 2, -123, 7, -120, 13, 0], col);
    for (let i = 0; i < 6; i++) line(c, -7, -83 - i * 4, 7, -83 - i * 4, '#eba76d', 2);
    poly(c, [-8, -98, -13, -119, 13, -119, 8, -98], col);
    line(c, -13, -118, 13, -118, '#ffcc74', 2);
    line(c, -9, -96, 9, -96, '#ff9851', 2);
    line(c, 0, -170, 0, -139, '#eff0dc', 1.2);
    glow(c, 0, -169, 6, '#ff7743');
    c.restore();
  }
  function bridge(c, x, y, scale, night = false) {
    c.save();
    c.translate(x, y);
    c.scale(scale, scale);
    const paint = night ? '#201d43' : '#873d49',
      edge = night ? '#ff579e' : '#ff9962',
      dark = night ? '#101430' : '#602f46';
    function cable(x1, y1, x2, y2, depth, offset) {
      const f = (t) => y1 * (1 - t) + y2 * t + 4 * depth * t * (1 - t);
      for (let i = 0; i < 40; i++) {
        const t = i / 40,
          px = x1 + (x2 - x1) * t + offset;
        const py = f(t);
        if (py < 0) line(c, px, py, px, 4, paint, 0.85 + 1.1 * t);
        if (night) glow(c, px, py, 5, '#f798fa');
      }
      c.beginPath();
      c.moveTo(x1 + offset, y1);
      c.quadraticCurveTo((x1 + x2) * 0.5 + offset, (y1 + y2) * 0.5 + 2 * depth, x2 + offset, y2);
      c.strokeStyle = paint;
      c.lineWidth = 3.5;
      c.stroke();
    }
    for (let off of [0, 37]) {
      cable(-740, 12, -439, -126, 39, off * 0.43);
      cable(-439 + off * 0.43, -127, off, -295, 142, 0);
      cable(0, -295, 580, 0, 112, off);
    }
    function pier(px, py, k) {
      c.save();
      c.translate(px, py);
      c.scale(k, k);
      for (let ty of [-285, -218, -142, -73, 45]) {
        c.fillStyle = paint;
        c.fillRect(-2, ty, 42, 11);
        c.fillStyle = dark;
        c.fillRect(-2, ty + 8, 42, 5);
        poly(c, [0, ty, 40, ty, 42, ty + 29, 31, ty + 14, 10, ty + 14, 0, ty + 30], paint);
      }
      for (let i of [0, 37]) {
        poly(c, [i - 11, 78, i - 6, -300, i + 6, -300, i + 9, 78], paint);
        poly(c, [i - 9, 78, i - 7, -300, i - 2, -300, i - 4, 78], dark);
        line(c, i - 8, 74, i - 6, -300, edge, 1.7);
        for (let t = -300; t < 0; t += 24) line(c, i - 6, t, i + 5, t, dark, 1);
        c.fillStyle = dark;
        c.fillRect(i - 4, -307, 8, 7);
        c.fillRect(i - 2, -314, 3, 10);
        if (night) glow(c, i, -314, 12, '#ff7688');
      }
      c.restore();
    }
    pier(-439, 0, 0.435);
    pier(0, 0, 1);
    poly(c, [-760, 1, 600, -9, 600, 20, -760, 6], dark);
    poly(c, [-760, -1, 600, -12, 600, -3, -760, 2], paint);
    for (let i = -730; i < 400; i += 14) {
      let t = (i + 740) / 1340;
      line(c, i, 1 - 4 * t, i + 7, 4 + 13 * t, paint, 1.6);
      line(c, i + 7, 4 + 13 * t, i + 14, 1 - 4 * t, paint, 1.6);
    }
    line(c, -724, -1, 608, -13, edge, 2);
    for (let i = -690; i < 402; i += 49) {
      let t = (i + 740) / 1340;
      line(c, i, -10 * t, i, -35 * t, paint, 1.7);
      line(c, i, -35 * t, i + 6, -35 * t, paint, 1.6);
      if (night) glow(c, i, -35 * t, 7, '#ffffa9');
    }
    c.restore();
  }
  function palm(c, x, y, h, lean, paint, seed) {
    const r = random(seed);
    c.save();
    c.translate(x, y);
    c.scale(h / 500, h / 500);
    let tip = (lean / h) * 500;
    c.beginPath();
    c.moveTo(-14, 0);
    c.quadraticCurveTo(tip * 0.28 - 8, -265, tip - 5, -500);
    c.lineTo(tip + 5, -500);
    c.quadraticCurveTo(tip * 0.28 + 10, -265, 14, 0);
    c.fillStyle = paint;
    c.fill();
    c.translate(tip, -500);
    for (let side of [-1, 1]) {
      for (let i = 0; i < 8; i++) {
        const dx = side * (i < 2 ? 80 + r() * 115 : i < 5 ? 150 + r() * 85 : 42 + r() * 132);
        const dy = -88 + i * 39 + 60 * (r() - 0.5),
          h = 46 + r() * 64;
        const pts = [];
        for (let j = 0; j <= 65; j++) {
          const t = j / 65;
          let px = t * dx,
            py = t * dy - h * 4 * t * (1 - t);
          pts.push([px, py]);
          if (j > 4) {
            let l = (12 + r() * 50) * Math.sin(t * Math.PI) ** 0.8;
            poly(
              c,
              [
                px,
                py - 2,
                px + side * (3 + r() * 7),
                py + 1,
                px + side * (l * 0.42 + r() * 9),
                py + l * (0.48 + t * 0.65),
              ],
              paint
            );
          }
        }
        c.beginPath();
        c.moveTo(0, 0);
        c.quadraticCurveTo(dx / 2, dy / 2 - h * 2, dx, dy);
        c.strokeStyle = paint;
        c.lineWidth = 4;
        c.stroke();
      }
    }
    c.restore();
  }
  function sea(c, y, mode, sun = 1194) {
    const r = random(2013),
      night = mode === 2;
    c.fillStyle = grad(
      c,
      y,
      y + 175,
      night ? ['#744578', '#352560', '#131d42'] : ['#ef9671', '#927082', '#4b5575', '#233650']
    );
    c.fillRect(0, y, 1600, 270);
    c.save();
    c.translate(sun, y);
    c.scale(1, 0.66);
    glow(c, 0, 0, 344, night ? '#ff608377' : '#ff9b37ed');
    c.restore();
    for (let i = 0; i < 2300; i++) {
      let x = r() * 1630 - 30,
        dy = r() * 163;
      const light = Math.abs(x - sun) < r() * (105 + dy);
      c.fillStyle = light ? (night ? '#ff789a9a' : '#fff6a6e6') : r() < 0.54 ? '#fff8ca42' : '#22185826';
      c.fillRect(x, y + dy, r() * (50 + dy * 0.2), 1 + r() * dy * 0.016);
    }
  }
  function grain(c, w, h) {
    const r = random(72);
    const pix = c.getImageData(0, 0, w, h);
    const a = pix.data;
    for (let i = 0; i < a.length; i += 4) {
      let d = (r() + r() - 1) * 8;
      a[i] += d;
      a[i + 1] += d;
      a[i + 2] += d;
    }
    c.putImageData(pix, 0, 0);
  }
  function frontierCover(c, id, aspect) {
    const r = random(442 + id);
    if (id === 3) {
      sky(c, 0, 1090, 279, 84, aspect);
      c.fillStyle = grad(c, 0, 600, ['#94283210', '#ff612944', '#cc3128ad']);
      c.fillRect(0, 0, 1600, 620);
      mountains(c, 0, 466, 1600, 192, 431, '#c66a50');
      for (const [x, y, w] of [
        [540, 160, 174],
        [748, 225, 123],
        [1370, 170, 168],
        [1560, 235, 97],
        [925, 331, 78],
      ]) {
        poly(
          c,
          [
            x - w * 1.48,
            480,
            x - w * 0.55,
            y + 90,
            x - w * 0.43,
            y + 14,
            x - w * 0.3,
            y,
            x + w * 0.44,
            y + 3,
            x + w * 0.5,
            y + 16,
            x + w * 0.61,
            y + 123,
            x + w * 1.44,
            480,
          ],
          grad(c, y, 460, ['#893946', '#5c2941', '#c34a34'])
        );
        poly(
          c,
          [x - w * 0.43, y + 14, x + w * 0.44, y + 3, x + w * 0.44, y + 22, x - w * 0.445, y + 32],
          '#fb9044'
        );
        poly(
          c,
          [
            x - w * 0.14,
            y + 28,
            x + w * 0.42,
            y + 22,
            x + w * 0.63,
            y + 147,
            x + w * 1.4,
            480,
            x - w * 0.8,
            480,
            x + w * 0.02,
            y + 139,
          ],
          '#d25736'
        );
        for (let i = 0; i < 19; i++)
          line(c, x - w * 0.45, y + 45 + i * 7, x + w * 0.49, y + 39 + i * 7, i % 4 ? '#5c263f44' : '#ffa34e88', 2);
      }
      c.fillStyle = grad(c, 433, 627, ['#b4492b', '#5b263b']);
      c.fillRect(0, 444, 1600, 189);
      for (const [x, h] of [
        [650, 309],
        [835, 215],
        [962, 155],
        [1220, 116],
        [1530, 259],
      ]) {
        c.save();
        c.translate(x, 476 - h);
        const ink = '#642434';
        poly(c, [-6, h, 6, h, 2, 0, -2, 0], ink);
        c.rotate(x * 0.74);
        for (let j = 0; j < 3; j++) {
          poly(c, [-2, 2, -7, -h * 0.1, 0, -h * 0.46, 4, -4], ink);
          c.rotate((Math.PI * 2) / 3);
        }
        c.restore();
      }
    } else if (id === 4) {
      c.fillStyle = grad(c, 0, 530, ['#050c2c', '#124285', '#48dfd2', '#bebffb']);
      c.fillRect(0, 0, 1600, 640);
      for (let i = 0; i < 640; i++) {
        c.fillStyle = `rgba(245,255,255,${r()})`;
        c.fillRect(1600 * r(), 380 * r(), 2, 2);
      }
      for (let i = 0; i < 1600; i += 3) {
        const y = 125 + Math.sin(i * 0.008) * 53 + Math.sin(i * 0.026) * 22 + 62 * Math.sin(i * 0.0043);
        const g = grad(c, y - 126 - r() * 83, y + 63, ['#17eac800', '#48f4c5ac', '#8affce0b']);
        poly(c, [i - 90, y - 230, i - 87, y - 230, i + 4, y + 57, i, y + 57], g);
      }
      mountains(c, 0, 475, 1600, 151, 473, '#687ec9', true);
      mountains(c, 405, 493, 1500, 138, 302, '#2d3c7a', true);
      c.fillStyle = grad(c, 440, 610, ['#718dcb', '#d6edf9']);
      c.fillRect(0, 469, 1600, 160);
      for (let i = 0; i < 110; i++) {
        const x = r() * 1620,
          h = r() ** 2 * 167 + 24;
        for (let j = 0; j < 3; j++)
          poly(
            c,
            [x - h * 0.2, 496 - j * h * 0.21, x, 496 - h * 0.63 - j * h * 0.21, x + h * 0.2, 496 - j * h * 0.21],
            j === 2 ? '#152c54' : '#213862'
          );
      }
      const at = (x) => 64 + Math.sin((x - 350) * 0.0016) * 175 - x * 0.063;
      for (let x = 0; x < 1600; x += 10) line(c, x, at(x), x + 10, at(x + 10), '#13233c', 3);
      for (const x of [744, 1034, 1320, 1554]) {
        const y = at(x);
        line(c, x, y, x, y + 27, '#121f45', 4);
        c.fillStyle = '#b02737';
        c.fillRect(x - 23, y + 24, 46, 34);
        c.fillStyle = '#ffc86f';
        c.fillRect(x - 21, y + 28, 42, 17);
        line(c, x, y + 28, x, y + 47, '#652938', 3);
      }
    } else {
      sky(c, 2, 1292, 286, 114, aspect);
      c.fillStyle = grad(c, 290, 646, ['#ab65f800', '#5929c7', '#191d67']);
      c.fillRect(0, 290, 1600, 352);
      for (let j = 0; j < 2; j++)
        for (let i = 0; i < 22; i++) {
          const x = i * 83 - 21,
            y = 300 + r() * 138 + j * 74;
          c.fillStyle = ['#293a9e', '#593a9f', '#f46827', '#1382c6', '#eb3164'][Math.floor(5 * r())];
          c.fillRect(x, y, 79, 236);
          c.fillRect(x + 6, y - 9, 24, 9);
          c.fillRect(x + 46, y - 9, 24, 9);
        }
      for (const [x, y, k] of [
        [844, 353, 0.72],
        [1270, 294, 1.06],
      ]) {
        c.save();
        c.translate(x, y);
        c.scale(k, k * aspect);
        c.rotate(-0.3);
        for (const [width, col] of [
          [47, '#1034a2'],
          [38, '#ff540c'],
          [24, '#ff9a1b'],
          [4, '#ffd652'],
        ]) {
          c.strokeStyle = col;
          c.lineWidth = width;
          c.beginPath();
          c.ellipse(0, 0, 155, 192, 0, 0, Math.PI * 2);
          c.stroke();
        }
        c.restore();
      }
      for (const [width, col] of [
        [52, '#312271'],
        [42, '#ff5d06'],
        [18, '#ffad08'],
      ]) {
        c.beginPath();
        c.moveTo(0, 395);
        c.bezierCurveTo(790, 286, 896, 656, 1634, 166);
        c.strokeStyle = col;
        c.lineWidth = width;
        c.stroke();
      }
    }
  }
  function cover(canvas, mode = 0, portrait = false) {
    const w = canvas.width,
      h = canvas.height,
      night = mode === 2 || mode === 4 || mode === 5;
    const c = canvas.getContext('2d', { alpha: false, willReadFrequently: true });
    c.setTransform(w / 1600, 0, 0, h / 900, 0, 0);
    const r = random(49);
    const span = portrait ? Math.max(650, ((900 * w) / h) * 1.35) : 1600;
    if (portrait) c.setTransform(w / span, 0, 0, h / 900, (-(1040 - span * 0.5) * w) / span, 0);
    const aspect = ((w / h) * 900) / span;
    const sx = portrait ? 1181 : 1187;
    if (mode >= 3) frontierCover(c, mode, aspect);
    else {
      sky(c, mode, sx, portrait ? 346 : 326, mode === 0 ? 94 : 61, aspect);
      mountains(c, 0, 469, 1600, 118, 7, night ? '#87487f' : '#da8070');
      mountains(c, 0, 470, 1600, 77, 61, night ? '#483366' : mode === 0 ? '#a55d6a' : '#5e81a8', mode === 1);
      if (mode !== 1) {
        city(c, 205, 463, 828, night ? 240 : 143, mode, true);
        city(c, 1295, 463, 355, 120, mode, true);
        tower(c, 848, 463, night ? 235 : 176, mode);
        city(c, 240, 463, 685, night ? 202 : 135, mode);
      } else mountains(c, 0, 479, 1600, 57, 513, '#395975');
      sea(c, 461, mode, sx);
      if (mode !== 1) bridge(c, 1410, 416, 1, night);
      if (mode === 0) {
        glow(c, sx, 431, 282, '#ffb4385c');
        glow(c, sx, 399, 166, '#ffde5548');
      }
      for (let i = 0; i < 9; i++) {
        const x = r() * 286 + 802,
          y = 128 + r() * 131,
          s = 3 + r() * 8;
        poly(
          c,
          [
            x - s,
            y - s * 0.44,
            x - 2,
            y - 1,
            x,
            y,
            x + s * 0.43,
            y - s * 0.46,
            x + s,
            y - s * 0.46,
            x,
            y + s * 0.25,
          ],
          night ? '#ddd9ef' : '#37394e'
        );
      }
    }
    // Coast road, reflected light and directional asphalt texture.
    poly(
      c,
      [0, 656, 1600, 502, 1600, 900, 0, 900],
      grad(
        c,
        506,
        900,
        night
          ? ['#845783', '#33253f', '#131830', '#0a1229']
          : ['#ffb46b', '#ae6356', '#4c4256', '#242739', '#141c32']
      )
    );
    for (let i = 0; i < 4800; i++) {
      const x = r() * 1840 - 240,
        y = 628 + r() * 370 - x * 0.077,
        l = r() ** 6 * 300 + 3;
      const dy = (l * (y - 476)) / (2210 - x);
      poly(
        c,
        [x, y, x + l, y - dy, x + l * 0.25, y + 1 + r() * 3 - dy * 0.25],
        r() < 0.45 ? '#ffb47421' : '#00021f31'
      );
    }
    const gold = night ? '#dc74ae' : '#ffbd66';
    poly(c, [0, 678, 1600, 520, 1600, 525, 0, 695], gold);
    poly(c, [0, 702, 1600, 528, 1600, 530, 0, 706], gold);
    poly(c, [0, 881, 671, 752, 633, 777, 0, 919], night ? '#b2abef' : '#f2b380');
    poly(c, [1237, 667, 1600, 588, 1600, 597, 1278, 671], gold);
    poly(c, [723, 900, 1600, 667, 1600, 687, 884, 900], night ? '#b6cbff' : '#ffd49d');
    poly(c, [913, 900, 1600, 697, 1600, 701, 937, 900], gold);
    for (let i = 0; i < 290; i++) {
      const x = r() * 1600,
        y = 660 + r() * 420,
        l = 70 + r() ** 3 * 370;
      line(c, x, y, x + l, y - (l * (y - 505)) / (2160 - x), r() < 0.6 ? '#17182a36' : '#fde8c624', r() * 1.6);
    }
    // Guard rail with posts and reflectors.
    for (let i = 0; i < 30; i++) {
      const t = i / 30,
        x = 1850 - 1875 * (1 - t) ** 2,
        k = 1 - 0.81 * t;
      c.fillStyle = '#131d31';
      c.fillRect(x, 534 - x * 0.044, 22 * k, 133 - 0.056 * x);
      c.fillStyle = '#955451';
      c.fillRect(x + 16 * k, 534 - x * 0.044, 6 * k, 130 - 0.056 * x);
      c.fillStyle = '#ffa546';
      c.fillRect(x + 2, 539 - x * 0.044, 12 * k, 9 * k);
      poly(
        c,
        [x, 666 - x * 0.1, x + 20, 666 - x * 0.1, x - 45, 681 - x * 0.104, x - 90, 680 - x * 0.104],
        '#1f1d364f'
      );
    }
    for (const [a, b, size] of [
      [553, 474, 34],
      [610, 496, 14],
    ]) {
      poly(c, [0, a, 1600, b, 1600, b + size * 0.33, 0, a + size], grad(c, a, a + size, ['#21263a', '#080f20']));
      poly(c, [0, a, 1600, b, 1600, b + 1, 0, a + 5], night ? '#cc669a' : '#ffc47f');
      line(c, 0, a + 12, 1600, b + 4, '#af6069', 2.2);
    }
    if (mode === 0 || mode === 2) {
      for (let i = 0; i < 7; i++) palm(c, 90 + i * 101, 562, 162 + r() * 126, 36 - r() * 106, '#54334a', i + 10);
      palm(c, 621, 581, 318, 37, '#292337', 17);
      palm(c, 567, 592, 450, -82, '#1e2135', 157);
      palm(c, 123, 632, 555, -32, '#101829', 21);
      palm(c, 1694, 529, 451, -19, '#292339', 95);
    }
    c.fillStyle = grad(c, 0, 0, ['#081229a1', '#0718347a', '#0b142000'], 0, 823);
    c.fillRect(0, 0, 1600, 900);
    c.fillStyle = grad(c, 648, 905, ['#070d2000', '#050f22bf']);
    c.fillRect(0, 648, 1600, 262);
    grain(c, w, h);
  }
  return { sky, city, tower, mountains, palm, bridge, sea, glow, grad, cloud, poly, line, random, cover, grain };
})();
