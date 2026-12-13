import { T, V, rand, clamp } from './kit.js';

// Wrap precipitation in world space, not screen space. Driving through it provides
// parallax, while particles remain stationary relative to the road when paused.
export function weather(p, kind, active = () => 1) {
  const r = rand(355 + p.id),
    rain = kind === 'rain',
    snow = kind === 'snow';
  const count = rain ? 1200 : snow ? 1000 : 490,
    points = new Float32Array(count * (rain ? 6 : 3));
  const seeds = Array.from({ length: count }, () => [r() * 80, r() * 32, r() * 80, r()]);
  const pos = new T.BufferAttribute(points, 3).setUsage(T.DynamicDrawUsage);
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', pos);
  const props = { transparent: true, depthWrite: false, color: rain ? 0x97b9ff : snow ? 0xf4feff : 0xff8a18 };
  const mat = rain
    ? new T.LineBasicMaterial(props)
    : new T.PointsMaterial({ ...props, size: snow ? 0.22 : 0.38, map: p.w.glow });
  const object = rain ? new T.LineSegments(geo, mat) : new T.Points(geo, mat);
  object.frustumCulled = false;
  p.w.scene.add(object);
  const wrap = (u, size) => u - size * Math.floor(u / size + 0.5);
  p.w.animate.push((time, d) => {
    const intensity = clamp(active(d));
    object.visible = intensity > 0;
    if (!object.visible) return;
    mat.opacity = intensity * (rain ? 0.21 : 0.91);
    const f = p.t.frame(d);
    let i = 0;
    for (const [a, b, c, v] of seeds) {
      const x = f.x + wrap(a - f.x + time * (rain ? 3 : 1 + v), 80);
      const y = f.y + wrap(b - f.y - time * (rain ? 29 : 1.34 + v), 32);
      const z = f.z + wrap(c - f.z + Math.sin(v * 9 + time), 80);
      points[i++] = x;
      points[i++] = y;
      points[i++] = z;
      if (rain) {
        points[i++] = x - 0.058;
        points[i++] = y + 0.48 + v * 0.23;
        points[i++] = z;
      }
    }
    pos.needsUpdate = true;
  });
}

// Paint a lattice beam with real diagonals. Local start/end are in the same batch frame.
export function truss(b, a, end, h, material, steps = 9, radius = 0.15) {
  const top = V(0, h, 0);
  b.tube(a, end, radius, material);
  b.tube(a.clone().add(top), end.clone().add(top), radius, material);
  const at = (i) =>
    a
      .clone()
      .lerp(end, i / steps)
      .addScaledVector(top, i % 2);
  for (let i = 0; i < steps; i++) b.tube(at(i), at(i + 1), radius * 0.62, material, radius * 0.62, 5);
}
