// Capture directly from the shipped race renderer, in an isolated browser context.
// All labels, distances and car specifications come from the running game.
const { chromium } = require('playwright');
const { mkdirSync, writeFileSync } = require('node:fs');
const { resolve, join } = require('node:path');
const { pathToFileURL } = require('node:url');
const root = resolve(__dirname, '..');
const images = join(root, 'docs', 'images');
const slugs = ['sunset-bay', 'misty-ridge', 'neon-harbor', 'red-mesa', 'aurora-pass', 'turbo-works'];
const requested = process.argv.slice(2);
const include = (name) => !requested.length || requested.includes(name);

// The original course, including bridges, jumps and terrain, from an oblique
// orthographic camera. Fog and directional shadow bounds are normally tuned
// for a windshield-height camera; re-fit them for the whole world here only.
function aerial(id) {
  opt.track = id;
  opt.mode = 0;
  opt.sound = false;
  begin();
  cancelAnimationFrame(frame);
  const { world: w, pass, gl } = renderer,
    t = w.track;
  const samples = Array.from({ length: t.length + 1 }, (_, i) => t.frame(i));
  const profile = samples.map((p, i) => p.y + t.jump(i));
  const finish = samples.at(-1),
    angle = Math.atan2(finish.z, finish.x) + [0.219, 0.153, 0.057, 0.124, 0.236, 0.069][id];
  const c = Math.cos(angle),
    s = Math.sin(angle),
    tilt = (29 * Math.PI) / 180;
  const u = samples.map((pt) => pt.x * c + pt.z * s);
  const v = samples.map((pt, d) => (-pt.x * s + pt.z * c) * Math.cos(tilt) - profile[d] * Math.sin(tilt));
  const size = (axis) => Math.max(...axis) - Math.min(...axis);
  const mid = (axis) => (Math.max(...axis) + Math.min(...axis)) * 0.5;
  // One fixed frame for all six sheets. Fit both axes with a single pixels/m
  // factor so hairpins, scale bars and the vertical loop remain proportional.
  const width = 3000,
    height = 1502,
    scale = Math.min((width - 392) / size(u), (height - 374) / size(v));
  const cx = mid(u),
    cy = mid(v) / Math.cos(tilt),
    x = c * cx - s * cy,
    z = s * cx + c * cy;
  const cam = pass.cam.clone();
  Object.assign(cam, {
    left: -width / scale / 2,
    right: width / scale / 2,
    top: height / scale / 2,
    bottom: -height / scale / 2,
    near: 5,
    far: 5200,
  });
  cam.position.set(x - s * 3200 * Math.sin(tilt), 3200 * Math.cos(tilt), z + c * 3200 * Math.sin(tilt));
  cam.up.set(s, 0, -c);
  cam.lookAt(x, 0, z);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
  const fog = w.scene.fog;
  w.scene.fog = null;
  w.sky.visible = false;
  w.uniforms.fogCol.value.setHex([0x0a325a, 0x18404a, 0x0f1547, 0xb25931, 0x183448, 0x124363][id]);
  for (const [, group] of w.chunks) group.visible = true;
  renderer.hero.root.visible = false;
  renderer.effects.pool.visible = false;
  for (const car of renderer.competitors) car.root.visible = false;
  const sun = w.sun,
    reach = (width / scale) * 0.61;
  sun.target.position.set(x, mid(profile), z);
  const dir = cam.position
    .clone()
    .set(-c * 0.59 + s * 0.77, 0.74, -s * 0.59 - c * 0.77)
    .normalize();
  sun.position.copy(sun.target.position).addScaledVector(dir, 3100);
  w.uniforms.sun.value.copy(dir);
  sun.color.setHex([0xffd59a, 0xffefa9, 0x84d8ff, 0xffcb80, 0xbee9ff, 0xffdfad][id]);
  sun.intensity = [5.2, 4.6, 4.4, 4.45, 3.58, 4.27][id];
  w.ambient.intensity = [1.14, 1.32, 1.8, 1.32, 1.63, 1.51][id];
  Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 5, far: 6000 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.map?.dispose();
  sun.shadow.map = null;
  sun.shadow.mapSize.set(4096, 4096);
  sun.shadow.normalBias = 0.22;
  sun.shadow.bias = -0.000055;
  // Move the water horizon to atlas distance; at 3 km the ordinary water shader
  // would otherwise return a single fog colour instead of waves and sun glints.
  const water = w.scene.children.find((o) => o.geometry?.type === 'PlaneGeometry' && o.material.isShaderMaterial);
  if (water) {
    water.material.fragmentShader = water.material.fragmentShader
      .replace('60.,750.', '1000.,5100.')
      .replace('.29,1.5', '.115,.33')
      .replace('shimmer*2.8', `shimmer*${[0.16, 0.045, 0.034][id]}`)
      .replace('vec3(.021,.23,.35)', id === 1 ? 'vec3(.018,.079,.09)' : 'vec3(.014,.18,.26)');
    water.material.needsUpdate = true;
  }
  pass.resize(width, height, true);
  pass.draw(w.scene, cam);
  if (gl.getContext().getError()) throw Error('Failed to render ' + t.name);
  const head = 156,
    foot = 342;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = head + height + foot;
  const g = canvas.getContext('2d'),
    paper = '#fff6df',
    gold = '#ffb94b',
    mint = '#64f4d4',
    ink = '#081322';
  const text = (str, x, y, sz, col = paper, align = 'left', family = 'Arial', ital = false) => {
    g.textAlign = align;
    g.textBaseline = 'middle';
    g.fillStyle = col;
    g.font = `${ital ? 'italic ' : ''}bold ${sz}px ${family},sans-serif`;
    g.fillText(str, x, y);
  };
  function rect(x, y, w, h, color) {
    g.fillStyle = color;
    g.fillRect(x, y, w, h);
  }
  const badge = (x, y, r, color) => {
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fillStyle = color;
    g.fill();
  };
  function line(pts, color, weight) {
    g.beginPath();
    for (const [x, y] of pts) g.lineTo(x, y);
    g.lineWidth = weight;
    g.strokeStyle = color;
    g.stroke();
  }
  rect(0, 0, width, canvas.height, ink);
  g.save();
  g.filter = id === 2 ? 'brightness(1.52) saturate(1.35)' : 'saturate(1.16) contrast(1.09)';
  g.drawImage(renderer.canvas, 0, head);
  g.filter = 'blur(12px)';
  g.globalCompositeOperation = 'screen';
  g.globalAlpha = id === 2 ? 0.4 : 0.13;
  g.drawImage(renderer.canvas, 0, head);
  g.restore();
  const shade = g.createLinearGradient(0, head, 0, head + height);
  for (const [pos, opacity] of [
    [0, 0.68],
    [0.16, 0.16],
    [0.5, 0.09],
    [0.87, 0.16],
    [1, 0.65],
  ])
    shade.addColorStop(pos, `rgba(5,13,29,${opacity})`);
  rect(0, head, width, height, shade);
  // A cartographic grid and a thin contrasting trace let the path stay legible
  // on roofs, in the ice cave, across gaps and under a spiral's upper deck.
  const route = samples.map(({ x, z }, d) => {
    const ndc = cam.position.clone().set(x, profile[d], z).project(cam);
    if (Math.max(Math.abs(ndc.x), Math.abs(ndc.y)) > 1) throw Error(`Off-map road at ${d} m`);
    return [((ndc.x + 1) * width) / 2, head + ((1 - ndc.y) * height) / 2];
  });
  const point = (d) => route[d];
  g.save();
  g.beginPath();
  g.rect(0, head, width, height);
  g.clip();
  for (let i = -24; i <= 24; i++) {
    const step = i * scale * 125;
    rect(width / 2 + step, head, 1.6, height, '#d0fbff14');
    rect(0, head + height / 2 + step, width, 1.6, '#d0fbff14');
  }
  g.lineJoin = g.lineCap = 'round';
  line(route, '#050a19d9', 17);
  line(route, '#fff8d9', 10);
  line(route, '#ff6327', 5);
  for (const pad of t.pads) {
    const [x, y] = point(pad.z);
    g.save();
    g.translate(x, y);
    g.rotate(Math.PI / 4);
    rect(-15, -15, 30, 30, ink);
    rect(-10, -10, 20, 20, mint);
    g.restore();
  }
  for (let d = 220; d < t.length - 86; d += 320) {
    if (t.pads.some((p) => Math.abs(p.z - d) < 46)) continue;
    const [x, y] = point(d),
      [x1, y1] = point(d + 6);
    g.save();
    g.translate(x, y);
    g.rotate(Math.atan2(y1 - y, x1 - x));
    const arrow = [
      [-10, -12],
      [6, 0],
      [-10, 12],
    ];
    line(arrow, ink, 12);
    line(arrow, paper, 6);
    g.restore();
  }
  const numbers = [...t.sections.map((a) => a[0]), t.length];
  const positions = [];
  numbers.forEach((d, i) => {
    const [x, y] = point(d),
      end = i === numbers.length - 1,
      color = i === 0 ? mint : end ? gold : paper;
    // Anchor section pins to the exact boundaries, and place the number away
    // from nearby turns. The projected map itself is never stretched.
    let best = -Infinity,
      tx,
      ty;
    for (let j = 0; j < 16; j++) {
      const a = (j * Math.PI) / 8,
        mx = x + 108 * Math.sin(a),
        my = y - 108 * Math.cos(a);
      const clear = Math.min(
        ...route.filter((_, k) => k % 10 === 0).map(([xx, yy]) => Math.hypot(xx - mx, yy - my))
      );
      const score =
        Math.min(clear, 103) -
        19 * Math.abs(Math.sin(a)) -
        22 * (my > y ? i % 2 : 1 - (i % 2)) -
        positions.filter(([xx, yy]) => Math.hypot(xx - mx, yy - my) < 144).length * 400;
      if (score > best) {
        best = score;
        tx = mx;
        ty = my;
      }
    }
    positions.push([tx, ty]);
    line(
      [
        [x, y],
        [tx, ty],
      ],
      ink,
      10
    );
    line(
      [
        [x, y],
        [tx, ty],
      ],
      color,
      4
    );
    badge(x, y, 18, ink);
    badge(x, y, 11, color);
    badge(tx, ty, 44, ink);
    badge(tx, ty, 39, color);
    if (end) {
      for (let j = 0; j < 4; j++)
        for (let k = 0; k < 4; k++) if ((j + k) % 2 === 0) rect(tx - 22 + 11 * j, ty - 22 + 11 * k, 11, 11, ink);
    } else text(String(i + 1).padStart(2, '0'), tx, ty + 2, 38, ink, 'center', 'Arial', true);
  });
  g.restore();
  const bottom = head + height;
  rect(0, head - 5, width, 5, gold);
  rect(0, bottom, width, 4, '#6f859c');
  text('0' + (id + 1), 46, 82, 91, gold, 'left', 'Arial', true);
  rect(192, 35, 6, 86, '#586a80');
  text(t.name, 244, 79, 68, paper, 'left', 'Microsoft YaHei');
  text(t.en, 244 + t.name.length * 71 + 38, 84, 47, '#9ab3cb', 'left', 'Arial', true);
  text(`${t.length.toLocaleString('en-US')} m`, width - 54, 82, 67, paper, 'right', 'Arial', true);
  text(
    `${t.sections.length} SECTORS    /    ${t.pads.length} BOOST PADS`,
    width - 428,
    86,
    32,
    mint,
    'right',
    'Arial',
    true
  );
  const bar = 250 * scale;
  rect(width - bar - 114, bottom - 106, bar + 76, 90, '#061423d6');
  text('250 m', width - 76 - bar / 2, bottom - 74, 32, paper, 'center');
  rect(width - 76 - bar, bottom - 46, bar, 7, paper);
  rect(width - 76 - bar / 2, bottom - 46, bar / 4, 7, gold);
  rect(width - 76 - bar, bottom - 46, bar / 4, 7, gold);
  const lo = Math.min(...profile),
    hi = Math.max(...profile);
  const y0 = bottom + 132,
    py = (h) => y0 - ((h - lo) * 92) / (hi - lo),
    px = (d) => 475 + (d / t.length) * (width - 540);
  text('高程范围', 57, bottom + 57, 41, paper, 'left', 'Microsoft YaHei');
  text(`${Math.round(lo)} ～ ${Math.round(hi)} m`, 57, bottom + 113, 38, mint, 'left', 'Arial', true);
  const graph = profile.map((h, i) => [px(i), py(h)]);
  line(graph, mint, 5);
  g.lineTo(px(t.length), y0 + 4);
  g.lineTo(px(0), y0 + 4);
  g.fillStyle = '#57e3dc26';
  g.fill();
  for (const d of numbers) {
    rect(px(d), bottom + 32, 2, 105, '#b6def93b');
    badge(px(d), py(profile[d]), 7, gold);
  }
  const col = (width - 65) / t.sections.length;
  t.sections.forEach(([d, label], i) => {
    const x = 37 + col * i;
    rect(x, bottom + 169, col - 12, 145, '#14243a');
    text('0' + (i + 1), x + 24, bottom + 218, 40, gold, 'left', 'Arial', true);
    text(label, x + 98, bottom + 218, 40, paper, 'left', 'Microsoft YaHei');
    text(d.toLocaleString('en-US') + ' m', x + 98, bottom + 274, 34, '#b5c9df', 'left', 'Arial', true);
  });
  // The atlas uses integer grid cells. No masonry, no row-dependent resizing.
  if (canvas.width !== 3000 || canvas.height !== 2000) throw Error('Unexpected atlas sheet dimensions');
  const tileW = 1800,
    tileH = 1200,
    gap = 16;
  if (id === 0) {
    const atlas = (window.courseAtlas = document.createElement('canvas'));
    atlas.width = 2 * tileW + 3 * gap;
    atlas.height = 3 * tileH + 4 * gap;
    const sheet = atlas.getContext('2d');
    sheet.fillStyle = '#344357';
    sheet.fillRect(0, 0, atlas.width, atlas.height);
    sheet.imageSmoothingQuality = 'high';
  }
  window.courseAtlas
    .getContext('2d')
    .drawImage(canvas, gap + (id % 2) * (tileW + gap), gap + Math.floor(id / 2) * (tileH + gap), tileW, tileH);
  const map = canvas.toDataURL('image/webp', 0.93);
  // One higher-detail flyover per course. All angles use the in-game geometry
  // and materials; only the camera, lighting and shadow coverage change.
  const [d, wide, heading, slope, across, lift] = [
    [1510, 253, -1.16, 37, 0, 19],
    [1549, 221, 1.29, 37, 6, 2],
    [3106, 445, -0.69, 31, 86, 54],
    [1452, 200, 0.83, 36, 0, 8],
    [3709, 203, -0.89, 36, 0, 1],
    [659, 395, -1.24, 36, 0, -61],
  ][id];
  for (const animate of w.animate) animate(5, d);
  // Include the actual entry grid and chase cars for a sense of scale.
  const racers = [renderer.hero, ...renderer.competitors];
  for (const [i, car] of racers.entries()) {
    const carZ = id === 5 ? 492 + i * 21 : d - 42 + i * 14;
    const pose = { ...game.player, z: carZ, x: i % 2 ? 0.49 : -0.45, v: 43 };
    car.root.visible = true;
    car.update(pose, 4, 0.05);
  }
  w.scene.fog = fog;
  fog.density = 0.00105;
  w.sky.visible = true;
  if (water) {
    water.material.fragmentShader = water.material.fragmentShader
      .replace('1000.,5100.', '170.,1100.')
      .replace('shimmer*0.16', 'shimmer*0.71');
    water.material.needsUpdate = true;
  }
  const focus = t.frame(d),
    yaw = focus.dir + heading,
    phi = (slope * Math.PI) / 180;
  const center = cam.position
    .clone()
    .set(focus.x + Math.cos(focus.dir) * across, focus.y + lift, focus.z + Math.sin(focus.dir) * across);
  const drone = renderer.camera,
    range = wide * 0.87;
  drone.position
    .set(-Math.sin(yaw) * Math.sin(phi), Math.cos(phi), Math.cos(yaw) * Math.sin(phi))
    .multiplyScalar(range)
    .add(center);
  drone.up.set(0, 1, 0);
  drone.lookAt(center);
  drone.aspect = 2;
  drone.fov = 32;
  drone.updateProjectionMatrix();
  w.sky.position.copy(drone.position);
  w.uniforms.fogCol.value.copy(fog.color);
  const side = cam.position.clone().set(Math.cos(yaw), 0, Math.sin(yaw));
  const ahead = cam.position.clone().set(Math.sin(yaw), 0, -Math.cos(yaw));
  const light = ahead.multiplyScalar(0.72).addScaledVector(side, -0.62);
  light.y = 0.71;
  light.normalize();
  w.uniforms.sun.value.copy(light);
  sun.target.position.copy(center);
  sun.position.copy(center).addScaledVector(light, wide * 2);
  Object.assign(sun.shadow.camera, {
    left: -wide * 0.72,
    right: wide * 0.72,
    bottom: -wide * 0.72,
    top: wide * 0.72,
    near: 2,
    far: wide * 4,
  });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias = 0.041;
  sun.shadow.bias = -0.00005;
  pass.resize(2400, 1200, true);
  pass.draw(w.scene, drone);
  canvas.width = 2400;
  canvas.height = 1200;
  g.filter = 'saturate(1.13) contrast(1.04)';
  g.drawImage(renderer.canvas, 0, 0);
  g.globalCompositeOperation = 'screen';
  g.filter = 'blur(16px)';
  g.globalAlpha = 0.15;
  g.drawImage(renderer.canvas, 0, 0);
  renderer.resize();
  return { map, flyover: canvas.toDataURL('image/webp', 0.94) };
}

// Draw the cars in pairs from the live garage, not from the menu illustrations.
function lineup(toy) {
  const mount = document.createElement('div');
  mount.style.cssText = 'position:fixed;left:-1200px;top:0;width:790px;height:390px';
  document.body.appendChild(mount);
  const showroom = studio ?? (studio = new Showroom());
  const canvas = document.createElement('canvas');
  canvas.width = 2880;
  canvas.height = 2434;
  const g = canvas.getContext('2d');
  g.imageSmoothingQuality = 'high';
  const accent = toy ? '#66efdc' : '#ffb03e',
    paper = '#fff4db',
    muted = '#a5bad2';
  function text(str, x, y, size, col = paper, align = 'left', italic = false) {
    g.textBaseline = 'middle';
    g.textAlign = align;
    g.fillStyle = col;
    g.font = `${italic ? 'italic ' : ''}bold ${size}px Arial,"Microsoft YaHei",sans-serif`;
    g.fillText(str, x, y);
  }
  function block(x, y, w, h, col) {
    g.fillStyle = col;
    g.fillRect(x, y, w, h);
  }
  block(0, 0, canvas.width, canvas.height, '#091424');
  text(toy ? '特技车系' : '公路车系', 44, 79, 67, paper);
  text(toy ? 'STUNT SERIES' : 'STREET SERIES', 378, 86, 46, accent, 'left', true);
  text('COAST RUSH    /    GARAGE     +     10 MODELS', 2835, 82, 39, muted, 'right', true);
  const colors = toy ? [2, 4, 0, 1, 3, 2, 5, 0, 4, 1] : [0, 1, 3, 2, 4, 0, 2, 4, 5, 1];
  for (let i = 0; i < Racing.models.length; i++) {
    const fit = Engineering.setup(null, i, toy);
    showroom.mount(mount, i, colors[i], toy, false, fit);
    const x = 27 + (i % 2) * 1421,
      y = 155 + Math.floor(i / 2) * 454;
    const panel = g.createLinearGradient(x, y, x + 500, y + 452);
    panel.addColorStop(0, '#16283e');
    panel.addColorStop(1, '#283d56');
    block(x, y, 1404, 437, panel);
    block(x, y, 8, 81, accent);
    text(String(i + 1).padStart(2, '0'), x + 36, y + 46, 38, accent, 'left', true);
    text(Racing.modelName(i, toy), x + 123, y + 48, 51, paper, 'left', true);
    text(Racing.models[i][toy ? 3 : 1], x + 569, y + 48, 37, muted);
    text(`${Math.round(fit.peak)} kW    /    ${fit.mass} kg`, x + 1360, y + 48, 38, '#cee0ee', 'right', true);
    for (const [j, theta] of [2.24, 0.877].entries()) {
      const left = x + 3 + j * 697;
      const pool = g.createRadialGradient(left + 350, y + 286, 0, left + 350, y + 286, 324);
      pool.addColorStop(0, '#b9e5ff36');
      pool.addColorStop(1, '#638acc00');
      block(left, y + 84, 694, 348, pool);
      g.save();
      g.translate(left + 347, y + 357);
      g.scale(1, 0.172);
      g.beginPath();
      g.arc(0, 0, 314, 0, 2 * Math.PI);
      g.fillStyle = '#0e1c2f55';
      g.fill();
      g.lineWidth = 5;
      g.strokeStyle = '#a3c5eb40';
      g.stroke();
      g.restore();
      showroom.angle = theta;
      showroom.render();
      if (showroom.gl.info.render.triangles < 100 || showroom.gl.getContext().getError())
        throw Error('Missing vehicle ' + i);
      g.drawImage(showroom.canvas, left, y + 82, 695, 343);
    }
  }
  mount.remove();
  return canvas.toDataURL('image/webp', 0.95);
}

// Advance the fixed-step simulator with steering/throttle inputs. All captured
// timing, damage, lap position and vehicle telemetry are from the active race.
function advance(distance) {
  const a = game.player;
  for (let n = 0; n < 24000 && !game.done && a.z < distance; n++) {
    const q = game.track.curve(a.z + 10);
    game.update(Racing.step, {
      gas: true,
      turn: Racing.clamp(q * 0.86 - a.x * 2, -1, 1),
      drift: Math.abs(q) > 0.7,
      boost: false,
    });
  }
  if (a.z < distance) throw Error('Failed to reach ' + distance);
  renderer.director.lastSpeed = a.v;
  renderer.draw(0.66, false);
  renderer.draw(0.18, false);
  hud.update(game, 0, true);
}
async function captures(page) {
  const snap = async (name, wait = 280) => {
    await page.waitForTimeout(wait);
    await page.screenshot({ type: 'jpeg', quality: 95, path: join(images, name + '.jpg') });
    console.log(name);
  };
  await page.reload();
  await page.evaluate(() => {
    opt.sound = false;
  });
  await snap('start');
  await page.evaluate(() => {
    opt.model = 7;
    opt.paint = 2;
    showPanel('garage');
  });
  await snap('garage');
  await page.evaluate(() => {
    opt.model = 0;
    opt.paint = 0;
    showPanel('workshop');
    const index = Engineering.items.findIndex((item) => item.id === 'damper');
    Workshop.act('part', index);
    Workshop.act('grade', 2);
    for (const el of document.querySelectorAll('[data-adjust]')) {
      el.value = el.max;
      el.dispatchEvent(new Event('input', { bubbles: true }));
    }
  });
  await snap('damper');
  await page.evaluate(() => {
    Workshop.act('inspect', 2);
    Workshop.act('cutaway');
  });
  await snap('suspension', 475);
  await page.evaluate(() => {
    menu();
    opt.builds = {};
  });
  for (const [id, d, model, color] of [
    [0, 103, 0, 0],
    [1, 741, 3, 1],
    [2, 151, 7, 4],
    [3, 1683, 2, 3],
    [4, 1447, 4, 2],
    [5, 2565, 0, 0],
  ]) {
    await page.evaluate(
      ({ id, model, color }) => {
        opt.track = id;
        opt.mode = id === 0 ? 0 : 1;
        opt.paint = color;
        opt.model = model;
        opt.toyModel = model;
        begin();
        cancelAnimationFrame(frame);
      },
      { id, model, color }
    );
    await page.evaluate(advance, d);
    await snap('race-' + slugs[id]);
    if (id === 0) {
      await page.evaluate(advance, await page.evaluate(() => game.track.length));
      await page.evaluate(() => {
        finish();
        cancelAnimationFrame(frame);
        replay(filmStarted + 808);
        cancelAnimationFrame(frame);
      });
      await snap('finish-line');
      await page.evaluate(() => {
        replay(filmStarted + 2405);
        cancelAnimationFrame(frame);
      });
      await snap('finish-air');
      await page.evaluate(() => {
        replay(filmStarted + 3200);
      });
      await snap('scoreboard', 911);
    }
  }
  // A controlled high-closing-speed contact makes the short-lived effect
  // reproducible; the game, not the gallery, determines damage and debris.
  await page.evaluate(() => {
    Object.assign(opt, { track: 2, mode: 0, model: 0, paint: 0 });
    begin();
    cancelAnimationFrame(frame);
    game.countdown = 0;
    game.time = 10;
    Object.assign(game.player, { v: 79, z: 128, x: 0.02 });
    game.ai.forEach((a, i) => Object.assign(a, { z: i ? 188 + i * 8 : 132.44, x: i ? 0.62 : 0.034, v: 41 }));
    renderer.director.lastSpeed = 79;
    renderer.draw(0.31, false);
    renderer.draw(0.17, false);
    for (let j = 0; j < 25; j++) {
      game.update(Racing.step, { turn: 0, gas: true });
      if (j % 4 === 0) renderer.draw(Racing.step * (j === 0 ? 1 : 4), false);
    }
    if (!game.impacts[0]?.blast) throw Error('Missed collision');
    hud.update(game, 0, true);
  });
  await snap('impact');
}

async function run() {
  mkdirSync(images, { recursive: true });
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH || undefined });
  const errors = [];
  try {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text().slice(0, 220));
    });
    await page.addInitScript(() => {
      let seed = 376;
      Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    });
    await page.goto(pathToFileURL(join(root, 'index.html')).href);
    const write = (name, data) => {
      const bytes = Buffer.from(data.split(',')[1], 'base64');
      if (bytes.length < 10240) throw Error('Empty render ' + name);
      writeFileSync(join(images, name + '.webp'), bytes);
      console.log(name, Math.round(bytes.length / 1024) + ' KB');
    };
    if (include('maps'))
      for (const [i, slug] of slugs.entries()) {
        const { map, flyover } = await page.evaluate(aerial, i);
        write('map-' + slug, map);
        write('air-' + slug, flyover);
      }
    if (include('maps'))
      write('atlas', await page.evaluate(() => window.courseAtlas.toDataURL('image/webp', 0.94)));
    if (include('cars')) {
      write('cars-street', await page.evaluate(lineup, false));
      write('cars-stunt', await page.evaluate(lineup, true));
    }
    if (include('shots')) await captures(page);
    if (errors.length) throw Error(errors.join('\n'));
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
