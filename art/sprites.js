// Vector sprites are rasterized once at high resolution, not rebuilt in the racing loop.
const Art = (() => {
  const { poly, line, grad, glow, random } = Scenery;
  function image(w, h, draw) {
    const el = document.createElement('canvas');
    el.width = w;
    el.height = h;
    draw(el.getContext('2d'));
    return el;
  }
  function car(paint, style = 0, driver = -1) {
    const [edge, hot, base, shade, sill, bounce] = PAINTS[paint];
    return image(1080, 640, (c) => {
      c.scale(2, 2);
      c.translate(270, 0);
      function path(d, col, stroke, width = 1) {
        const p = new Path2D(d);
        c.fillStyle = col;
        c.fill(p);
        if (stroke) {
          c.strokeStyle = stroke;
          c.lineWidth = width;
          c.stroke(p);
        }
      }
      function oval(x, y, rx, ry, fill, stroke, width) {
        c.beginPath();
        c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
        c.fillStyle = fill;
        c.fill();
        if (stroke) {
          c.lineWidth = width;
          c.strokeStyle = stroke;
          c.stroke();
        }
      }
      function sides(draw) {
        c.save();
        draw();
        c.scale(-1, 1);
        draw();
        c.restore();
      }
      function rect(x, y, w, h, color) {
        c.fillStyle = color;
        c.fillRect(x, y, w, h);
      }
      const ink = '#070917',
        rubber = grad(c, 200, 303, ['#040512', '#1e2031', '#060b16']);
      const metal = grad(c, 233, 271, ['#fbd599', '#2e2c40', '#0e1626', '#b8a792']);
      sides(() => {
        path('M157 206L230 194Q242 244 232 294Q228 304 166 303L156 291Z', rubber, ink, 4);
        for (let x = 169; x < 235; x += 7) line(c, x, 273, x - 2, 300, ink, 2);
        path('M166 91L222 85 232 107 191 107Z', ink);
        path(
          'M201 94L211 79Q233 72 256 83L251 101 211 103Z',
          grad(c, 77, 105, [edge, base, shade, ink]),
          ink,
          2.5,
        );
        path('M212 83Q227 73 252 83L231 81Z', '#ffe6a3');
        path(
          'M0 13Q92 13 130 21Q149 25 167 52L205 105 231 125Q241 132 240 191L236 243 228 272 0 279Z',
          grad(c, 12, 247, [edge, hot, base, shade, sill]),
        );
        path('M0 13Q92 13 130 21Q149 25 167 52L205 105 231 125Q241 132 240 191L236 243 228 272', '#0000', ink, 3);
        path('M0 24L116 29Q136 31 146 50L181 104 0 103Z', ink);
        path(
          'M0 28Q106 28 121 34Q133 38 142 52L168 96 0 95Z',
          grad(c, 28, 98, ['#78586c', '#3c3a5c', '#191d37', '#0c1020']),
        );
        path('M3 30L114 32 40 58Z', '#ffe2a414');
        path('M141 53L162 93 119 94Z', '#f4997926');
        path('M130 23Q152 32 190 92L161 67Z', edge);
        path('M158 78L198 100 228 125 173 110Z', hot);
        for (let y = 39; y < 97; y += 6) line(c, 0, y, 127 + (y - 39) * 0.67, y, '#ffb48150', 0.7);
        path('M52 93L57 69Q81 62 97 72L104 94Z', '#101328');
      });
      path('M-185 99L185 99 230 127 222 188 0 211-222 188-230 127Z', grad(c, 95, 213, [hot, base, shade, sill]));
      path('M-222 125L220 125 216 190-216 190Z', ink);
      path('M-220 126L220 126 214 146-215 144Z', '#282034');
      path('M-225 120L225 120 213 127-213 127Z', edge);
      path('M-222 127L222 127 210 131-210 131Z', shade);
      path(
        'M-241 191L-216 187 0 197 216 187 241 191 238 244 225 271 170 285-170 285-225 271-238 244Z',
        grad(c, 189, 275, [hot, base, shade, sill, '#100e20']),
        ink,
        3,
      );
      path('M-239 191L-219 186 219 186 239 191 193 197-193 197Z', hot);
      path('M-236 239L-190 237-71 249 71 249 190 237 236 239 226 277 175 290-175 290-226 277Z', ink);
      sides(() => {
        path('M201 133L232 129 238 144 235 191 212 185Z', shade);
        path('M184 104L232 123 239 154 225 128 195 122Z', edge);
        path('M203 194L241 190 239 231 211 232 180 222 213 215Z', shade);
        path('M226 200L239 193 236 218 218 224Z', sill);
        path('M65 228L218 222 212 233 65 242Z', ink);
        path('M148 229L209 224 204 229 142 233Z', '#ff491c');
        path('M68 247L77 254 109 255 108 281 84 278Z', '#241e32');
        path('M209 268L236 251 241 276 195 286 5 293 60 284 155 281Z', '#1d2131');
        path('M98 281L213 275 239 269 237 274 211 280Z', bounce);
        path('M36 254L48 254 48 290 30 285Z', '#222333');
        path('M28 247L37 246 38 293 31 294Z', '#040817');
        for (const x of [135, 175]) {
          oval(x, 256, 20, 18, metal, ink, 3);
          oval(x, 256, 15, 13, '#01040b');
          oval(x, 260, 10, 6, '#161422');
        }
        if (style !== 1) {
          for (const x of [111, 180]) {
            oval(x, 157, 32, 31, '#111226', '#070a17', 3);
            oval(x, 157, 28, 27, '#cd091c', '#fc2115', 2);
            oval(x, 157, 22, 21, '#8a0416', '#ff501c', 7);
            oval(x, 157, 23, 22, '#891023', '#ffe298', 3);
            oval(x, 157, 16, 16, '#5f0616', '#df0a14', 4);
            oval(x, 157, 9, 9, '#901023');
            glow(c, x, 157, 51, '#ff26014f');
          }
        } else {
          path('M56 143L211 132 193 168 82 169Z', '#880e20', '#f94021', 3);
          path('M69 148L206 137 199 145 79 157Z', '#ffefa7', '#ff6345', 3);
          path('M91 159L193 150 189 159 96 164Z', '#ff5845');
        }
        path('M64 170L72 177 72 211 68 229 57 241 56 212Z', sill);
      });
      path('M-59 190L59 190 69 198 64 242-64 242-69 198Z', '#120f21', sill, 3);
      rect(-51, 194, 102, 45, '#f6d9ae');
      c.fillStyle = '#141529';
      c.textAlign = 'center';
      c.font = 'bold 11px sans-serif';
      c.fillText('湾 岸   5 3 0', 0, 207);
      c.font = 'bold 30px Arial';
      c.fillText(
        driver < 0 ? '08-86' : ['01-70', '73-50', '25-10', '08-44', '22-72', '09-36', '32-19'][driver],
        0,
        234,
      );
      path('M-20 146H20L0 160Z', '#ffc777');
      path('M-11 148H11L0 154Z', '#c21725');
      if (style !== 1) {
        sides(() => {
          path('M124 115L141 68 160 68 152 116Z', ink);
          path('M138 108L149 78 153 78 149 113Z', shade);
        });
        path('M-237 64Q0 55 237 64L232 86Q0 80-232 86Z', grad(c, 60, 86, [hot, shade, ink, ink]), ink, 3);
        path('M-230 62Q0 54 230 62L220 69Q0 64-220 69Z', base);
        path('M-236 62Q0 52 236 62L224 64Q0 57-224 64Z', edge);
        sides(() => {
          path('M216 59L237 56 242 91 224 96Z', grad(c, 56, 96, [hot, base, shade, ink]), ink, 2);
        });
        rect(-65, 75, 130, 4, '#fe4028');
      }
      if (style === 2) {
        rect(-28, 14, 56, 11, '#e5e4db');
        rect(-28, 99, 56, 21, '#e5e4db');
      }
    });
  }
  function lantern(night) {
    return image(380, 800, (c) => {
      const light = night ? '#a1f9ff' : '#fff599';
      poly(c, [285, 800, 297, 135, 217, 55, 64, 55, 65, 44, 220, 44, 312, 133, 312, 800], '#192336');
      line(c, 299, 138, 293, 800, night ? '#f578da' : '#b56858', 3);
      poly(c, [49, 47, 179, 47, 166, 68, 62, 68], '#293046');
      line(c, 63, 67, 165, 67, light, 7);
      glow(c, 104, 67, night ? 124 : 72, light + '88');
      if (night) {
        line(c, 310, 346, 311, 500, '#ff74c4', 6);
        glow(c, 311, 421, 72, '#e68aff80');
      }
    });
  }
  function billboard(chevron, mode) {
    return image(512, 308, (c) => {
      c.fillStyle = '#161c31';
      c.fillRect(46, 180, 20, 128);
      c.fillRect(440, 180, 20, 128);
      c.fillStyle = mode === 2 ? '#ff4ba9' : '#ff6221';
      c.fillRect(0, 0, 512, 197);
      c.fillStyle = '#0d1b34';
      c.fillRect(6, 6, 500, 184);
      if (chevron) {
        for (let i = 0; i < 3; i++) {
          const x = 28 + i * 157;
          poly(
            c,
            [x, 23, x + 78, 23, x + 141, 97, x + 78, 174, x, 174, x + 64, 97],
            mode === 2 ? '#46edff' : '#ffce49',
          );
        }
      } else {
        c.save();
        c.transform(1, 0, -0.18, 1, 34, 0);
        c.font = 'italic 1000 98px Arial';
        c.textAlign = 'center';
        c.fillStyle = '#fff3cd';
        c.fillText('COAST', 174, 108);
        c.fillStyle = '#ff782d';
        c.fillText('RUSH', 300, 180);
        c.restore();
      }
    });
  }
  function gate(label, mode) {
    return image(1500, 685, (c) => {
      const accent = ['#ff6623', '#ffad22', '#fe439b'][mode];
      for (const x of [8, 1405]) {
        c.fillStyle = '#18172b';
        c.fillRect(x, 84, 87, 602);
        c.fillStyle = '#354056';
        c.fillRect(x + 9, 211, 52, 480);
        c.fillStyle = '#10182c';
        c.fillRect(x + 11, 211, 38, 480);
        c.fillStyle = accent;
        c.fillRect(x + 11, 232, 9, 448);
        for (let j = 0; j < 6; j++) line(c, x + 12, 237 + j * 75, x + 65, 300 + j * 75, '#616073', 8);
      }
      c.fillStyle = '#0b1225';
      c.fillRect(0, 0, 1500, 198);
      c.fillStyle = accent;
      c.fillRect(0, 0, 1500, 9);
      c.fillRect(0, 178, 1500, 10);
      c.fillStyle = '#28354b';
      c.fillRect(0, 17, 1500, 3);
      c.fillStyle = '#fff1d0';
      c.font = 'italic 1000 115px Arial';
      c.textAlign = 'center';
      c.fillText(label, 750, 136);
      for (const x of [48, 1210]) {
        for (let i = 0; i < 6; i++)
          for (let j = 0; j < 3; j++)
            if ((i + j) % 2 === 0) {
              c.fillStyle = '#fff9eb';
              c.fillRect(x + 40 * i, 33 + 40 * j, 40, 40);
            }
      }
      for (let i = 1; i < 9; i++) {
        c.fillStyle = '#ffedbb';
        c.fillRect(161 * i + 4, 184, 63, 9);
        glow(c, 161 * i + 30, 190, 55, '#ffcc8469');
      }
    });
  }
  function tree(seed) {
    return image(500, 620, (c) => {
      const r = random(686 + seed);
      c.save();
      c.translate(250, 607);
      c.scale(1, 0.112);
      glow(c, 0, 0, 250, '#10192ee6');
      c.restore();
      poly(c, [228, 620, 245, 165, 260, 165, 284, 620], '#382d3a');
      for (let i = 0; i < 12; i++) line(c, 251, 435, (r() - 0.5) * 300 + 250, 120 + r() * 145, '#42313a', 11);
      const colors =
        seed === 1
          ? ['#45263d', '#812338', '#c24634', '#f6783f', '#ffd463']
          : ['#112238', '#164048', '#266451', '#609049', '#bbbe5c'];
      for (let k = 0; k < 34; k++) {
        const a = r() * Math.PI * 2,
          dx = r() ** 0.5 * 128,
          x = 250 + dx * Math.sin(a),
          y = 265 + dx * Math.cos(a);
        for (let i = 0; i < 75; i++) {
          const a = r() * Math.PI * 2,
            rr = r() ** 0.5,
            xx = x + Math.sin(a) * rr * 89,
            yy = y + Math.cos(a) * rr * 112;
          const j = Math.min(4, Math.max(0, Math.floor((y - yy) / 66 + 1.6 + (300 - yy) / 191 + r())));
          c.fillStyle = colors[j];
          c.beginPath();
          c.arc(xx, yy, 7 + r() * 22, 0, Math.PI * 2);
          c.fill();
        }
      }
    });
  }
  function building(seed, night) {
    return image(360, 1152, (c) => {
      const r = random(seed * 2354 + 302);
      c.fillStyle = night ? '#151833' : '#52516b';
      c.fillRect(30, 68, 300, 1084);
      c.fillRect(69, 43, 195, 38);
      c.fillRect(191, 2, 4, 63);
      c.fillStyle = night ? '#272150' : '#7a6473';
      c.fillRect(191, 71, 135, 1081);
      const accent = ['#fb67bd', '#4beaff', '#ffae72', '#b780ff'][seed];
      for (let j = 0; j < 46; j++)
        for (let i = 0; i < 12; i++) {
          c.fillStyle = night
            ? r() > 0.68
              ? r() > 0.33
                ? '#ffd590'
                : accent
              : '#0d112b'
            : r() > 0.5
              ? '#fc996f'
              : '#312f4b';
          c.fillRect(36 + i * 24, 80 + j * 23, 18, 11);
        }
      if (night) {
        c.fillStyle = accent;
        c.fillRect(30, 68, 300, 9);
        c.fillRect(327, 68, 7, 1044);
        c.fillStyle = '#121529';
        c.fillRect(204, 533, 103, 422);
        c.strokeStyle = accent;
        c.lineWidth = 5;
        c.strokeRect(204, 533, 103, 422);
        c.font = 'bold 71px sans-serif';
        c.fillStyle = accent;
        c.shadowColor = accent;
        c.shadowBlur = 17;
        [...['湾岸疾驰', '极速车房', '星夜电台', '霓虹港区'][seed]].forEach((s, i) =>
          c.fillText(s, 221, 624 + i * 93),
        );
      }
    });
  }
  // Wide open centres keep distant traffic readable even when several portals overlap.
  function portal(mode) {
    const bridge = mode === 0,
      alpine = mode === 1;
    return image(1240, bridge ? 1540 : 760, (c) => {
      if (bridge) {
        for (const x of [66, 1026]) {
          c.fillStyle = '#4c273a';
          c.fillRect(x, 56, 148, 1484);
          c.fillStyle = '#bb4137';
          c.fillRect(x + 14, 58, 106, 1484);
          c.fillStyle = '#ee5636';
          c.fillRect(x + 14, 58, 17, 1484);
          c.fillStyle = '#ffba60';
          c.fillRect(x + 14, 58, 4, 1484);
          c.fillStyle = '#652133';
          c.fillRect(x + 47, 21, 56, 37);
          c.fillRect(x + 66, 0, 18, 30);
          for (let j = 76; j < 1534; j += 84) {
            c.fillStyle = '#902533';
            c.fillRect(x + 3, j, 142, 6);
            for (let k = 0; k < 5; k++) line(c, x + 25 + 18 * k, j, x + 25 + 18 * k, j + 4, '#fc7951', 2);
          }
          for (let j = 1174; j < 1530; j += 76)
            poly(c, [x, 55 + j, x + 148, j, x + 148, j + 19, x, 74 + j], '#ffcb79');
          glow(c, x + 76, 19, 28, '#ffbd6a');
        }
        for (const y of [112, 465, 813]) {
          c.fillStyle = '#652738';
          c.fillRect(207, y, 826, 100);
          c.fillStyle = '#c34132';
          c.fillRect(202, y, 829, 72);
          c.fillStyle = '#ffb662';
          c.fillRect(198, y, 835, 5);
          poly(c, [210, y + 80, 375, y + 80, 210, y + 211], '#6c2635');
          poly(c, [1031, y + 80, 865, y + 80, 1031, y + 211], '#6c2635');
          for (let x = 251; x < 1000; x += 95) line(c, x, y + 16, x, y + 68, '#8a2930', 5);
        }
        for (let x = 380; x < 924; x += 143) {
          line(c, x, 912, x + 49, 912, '#ffeba3', 9);
          glow(c, x + 24, 910, 45, '#ffcf65a1');
        }
      } else if (alpine) {
        for (const x of [114, 1057]) {
          c.fillStyle = '#4d2131';
          c.fillRect(x, 113, 65, 647);
          c.fillStyle = '#d93a27';
          c.fillRect(x + 5, 118, 48, 591);
          c.fillStyle = '#ff743c';
          c.fillRect(x + 6, 120, 7, 580);
          c.fillStyle = '#172338';
          c.fillRect(x - 4, 670, 72, 90);
        }
        c.fillStyle = '#8e1a24';
        c.fillRect(57, 211, 1126, 32);
        c.fillStyle = '#ed4226';
        c.fillRect(56, 210, 1128, 20);
        c.fillStyle = '#562335';
        c.fillRect(581, 111, 78, 100);
        c.fillStyle = '#ffae36';
        c.fillRect(592, 111, 56, 87);
        c.fillStyle = '#44182a';
        c.fillRect(596, 111, 48, 81);
        poly(c, [38, 51, 1202, 51, 1174, 140, 66, 140], '#94272a');
        poly(c, [38, 54, 1202, 54, 1176, 120, 64, 120], '#f05234');
        poly(c, [0, 0, 141, 32, 1100, 32, 1240, 0, 1220, 49, 1098, 80, 142, 80, 20, 49], '#162137');
        line(c, 135, 36, 1108, 36, '#ffe6ae', 4);
      } else {
        const wall = [
          0, 0, 1240, 0, 1240, 760, 1078, 760, 1078, 342, 929, 176, 311, 176, 162, 342, 162, 760, 0, 760,
        ];
        poly(c, wall, '#11152f');
        poly(c, [0, 0, 1240, 0, 1240, 80, 0, 80], '#302557');
        for (let j = 0; j < 2; j++) {
          c.save();
          if (j) {
            c.translate(1240, 0);
            c.scale(-1, 1);
          }
          const neon = j ? '#fb4793' : '#40f5ff';
          for (const k of [0, 28]) {
            line(c, 129 - k, 735, 129 - k, 327 - k * 0.5, neon, 10);
            line(c, 129 - k, 327 - k * 0.5, 294 - k * 0.5, 141 - k, neon, 10);
            line(c, 294 - k * 0.5, 141 - k, 559, 141 - k, neon, 10);
          }
          line(c, 327, 163, 508, 163, '#ffdbff', 8);
          glow(c, 386, 146, 147, neon + '68');
          for (let i = 0; i < 4; i++)
            poly(c, [16, 405 + 82 * i, 92, 442 + 82 * i, 92, 480 + 82 * i, 16, 443 + 82 * i], neon);
          c.restore();
        }
      }
    });
  }

  function sideView(paint) {
    const [edge, hot, base, shade, sill] = PAINTS[paint];
    return image(620, 560, (c) => {
      c.scale(2, 2);
      poly(c, [0, 278, 228, 234, 309, 172, 305, 153, 233, 137, 0, 153], '#0a0a17');
      const body = new Path2D(
        'M0 18Q66 2 126 12Q153 16 192 48L272 60Q299 65 304 107L306 150 282 169 170 222 0 271Z',
      );
      c.fillStyle = grad(c, 19, 230, [edge, hot, base, shade, sill, sill]);
      c.fill(body);
      c.strokeStyle = '#111328';
      c.lineWidth = 3;
      c.stroke(body);
      poly(c, [35, 89, 63, 26, 124, 20, 179, 52, 115, 89], '#161829');
      poly(c, [74, 30, 127, 23, 171, 47, 141, 44, 152, 50, 62, 69], '#685261');
      poly(c, [94, 26, 109, 26, 87, 87, 72, 89], '#080d20');
      poly(c, [84, 86, 199, 53, 284, 63, 299, 90, 84, 151], base);
      poly(c, [84, 106, 296, 71, 268, 61, 109, 83], hot);
      poly(c, [93, 86, 255, 59, 200, 52], edge);
      poly(c, [123, 126, 278, 83, 208, 160, 110, 201], sill);
      poly(c, [124, 113, 235, 83, 122, 124], shade);
      poly(c, [72, 247, 293, 140, 300, 156, 80, 263], base);
      line(c, 90, 235, 275, 154, edge, 3);
      poly(c, [161, 79, 179, 57, 209, 55, 206, 70, 190, 79], '#0c1023');
      poly(c, [170, 68, 179, 55, 207, 54, 213, 62], hot);
      for (const [x, y, rx, ry] of [
        [271, 133, 23, 48],
        [164, 192, 36, 63],
      ]) {
        for (const [k, color] of [
          [1.13, base],
          [1.04, '#040611'],
          [0.81, '#252334'],
          [0.72, '#0b0c19'],
          [0.6, '#736365'],
          [0.55, '#161924'],
          [0.24, '#393543'],
        ]) {
          c.beginPath();
          c.ellipse(x, y, rx * k, ry * k, 0.21, 0, Math.PI * 2);
          c.fillStyle = color;
          c.fill();
        }
      }
    });
  }

  const cache = new Map();
  function sprite(key, draw) {
    if (!cache.has(key)) cache.set(key, draw());
    return cache.get(key);
  }
  function vehicle(color, style = 0, driver = -1) {
    return sprite(`car${color}-${style}-${driver}`, () => {
      const original = car(color, style, driver);
      // Mip levels keep the thin trim on distant cars stable without per-frame filtering.
      let img = original;
      while (img.width > 44) {
        const w = Math.round(img.width / 2),
          h = Math.round(img.height / 2);
        img.smaller = image(w, h, (c) => c.drawImage(img, 0, 0, w, h));
        img = img.smaller;
      }
      return original;
    });
  }
  function scenery(mode) {
    const night = mode === 2;
    return {
      portal: sprite('portal' + mode, () => portal(mode)),
      lamp: sprite(`lamp${night}`, () => lantern(night)),
      palm: [1, 2, 3].map((i) =>
        sprite('palm' + i, () =>
          image(600, 900, (c) => Scenery.palm(c, 300, 900, 654, 32 * i - 64, '#181c30', 11 * i)),
        ),
      ),
      tree: mode === 1 ? [0, 1, 2].map((i) => sprite('tree' + i, () => tree(i))) : [],
      building: mode === 1 ? [] : [0, 1, 2, 3].map((i) => sprite(`bldg${i}${night}`, () => building(i, night))),
      sign: sprite('sign' + mode, () => billboard(true, mode)),
      ad: sprite('ad' + mode, () => billboard(false, mode)),
      gates: ['COAST RUSH', 'SECTOR  02', 'SECTOR  03', 'FINISH'].map((s) =>
        sprite(s + mode, () => gate(s, mode)),
      ),
      shadow: sprite('shadow', () =>
        image(380, 120, (c) => {
          c.scale(1, 0.315);
          glow(c, 190, 190, 190, '#040415');
          glow(c, 190, 190, 172, '#020410');
        }),
      ),
      glow: sprite('taillight', () => image(128, 128, (c) => glow(c, 64, 64, 64, '#ff2402e0'))),
      smoke: sprite('smoke', () => image(128, 128, (c) => glow(c, 64, 64, 64, '#e5dbe0a6'))),
    };
  }
  function horizon(mode, aspect) {
    const night = mode === 2;
    return image(2400, 1125, (c) => {
      c.scale(1.5, 1.5);
      Scenery.sky(c, mode, 1046, 326, mode === 0 ? 88 : 52, aspect);
      Scenery.mountains(c, 0, 468, 1600, 114, 39, night ? '#603764' : mode === 1 ? '#87aace' : '#da8170');
      Scenery.mountains(
        c,
        0,
        473,
        1600,
        85,
        41,
        night ? '#472655' : mode === 1 ? '#5377a3' : '#ad5a67',
        mode === 1,
      );
      if (mode !== 1) {
        Scenery.city(c, 0, 465, 870, night ? 240 : 129, mode, true);
        Scenery.city(c, 1100, 465, 520, 205, mode, true, 53);
        Scenery.city(c, 115, 465, 711, night ? 197 : 118, mode);
        Scenery.tower(c, 676, 465, night ? 251 : 183, mode);
        Scenery.city(c, 1243, 465, 400, night ? 259 : 145, mode);
      }
      Scenery.sea(c, 465, mode, 1046);
      if (mode === 0) {
        Scenery.bridge(c, 1303, 442, 0.86);
        glow(c, 1046, 452, 242, '#ffbd5489');
      }
      if (mode === 1) Scenery.mountains(c, 0, 507, 1600, 54, 95, '#325273');
    });
  }
  const side = (paint) => sprite('side' + paint, () => sideView(paint));
  return { image, scenery, vehicle, side, horizon };
})();
