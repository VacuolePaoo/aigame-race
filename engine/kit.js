// Geometry utilities shared by the car rigs, landmarks and swept track ribbons.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export { T };
export const V = (...v) => new T.Vector3(...v),
  up = V(0, 1, 0),
  white = 0xffffff;
export const { sin, cos, PI, abs } = Math;
export const tau = 2 * PI,
  lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (n, l = 0, h = 1) => Math.max(l, Math.min(h, n));
export function rand(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
export function texture(w, h, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d'), w, h);
  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}
export function frame(track, d) {
  const p = track.frame(d),
    a = p.dir,
    h = p.pitch,
    b = p.bank;
  const f = V(sin(a) * cos(h), sin(h), -cos(a) * cos(h));
  const r = V(cos(a), 0, sin(a));
  const n = r.clone().cross(f);
  r.multiplyScalar(cos(b)).addScaledVector(n, -sin(b));
  n.crossVectors(r, f);
  const q = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(r, n, f.clone().negate()));
  const o = V(p.x, p.y, p.z);
  return {
    o,
    r,
    n,
    f,
    q,
    ...p,
    at: (x = 0, y = 0, z = 0) => o.clone().addScaledVector(r, x).addScaledVector(n, y).addScaledVector(f, z),
  };
}
const primitives = new Map();
function geo(key, make) {
  if (!primitives.has(key)) primitives.set(key, make());
  return primitives.get(key);
}
const box = geo('box', () => new T.BoxGeometry());
const v = V(),
  normal = new T.Matrix3(),
  whiteColor = new T.Color(),
  mat = new T.Matrix4();
// Static meshes in each 120 m chunk are batched by surface, not one draw call per leaf or window.
export class Batch {
  constructor(defaultMat) {
    this.default = defaultMat;
    this.groups = new Map();
    this.matrix = new T.Matrix4();
  }
  anchor(pos = V(), rotation = 0) {
    const q = typeof rotation === 'number' ? new T.Quaternion().setFromAxisAngle(up, rotation) : rotation;
    this.matrix.makeRotationFromQuaternion(q).setPosition(pos);
    return this;
  }
  bucket(surface) {
    const material = surface?.isMaterial ? surface : this.default;
    whiteColor.set(surface?.isMaterial ? white : surface);
    if (!this.groups.has(material)) this.groups.set(material, { pos: [], norm: [], uv: [], rgb: [], idx: [] });
    return this.groups.get(material);
  }
  add(g, x, y, z, sx, sy, sz, surface, rx = 0, ry = 0, rz = 0) {
    const rot = rx?.isQuaternion ? rx : new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ'));
    mat.compose(V(x, y, z), rot, V(sx, sy, sz)).premultiply(this.matrix);
    normal.getNormalMatrix(mat);
    const out = this.bucket(surface),
      offset = out.pos.length / 3,
      attr = g.attributes;
    const { r, g: green, b } = whiteColor;
    for (let i = 0; i < attr.position.count; i++) {
      v.fromBufferAttribute(attr.position, i).applyMatrix4(mat);
      out.pos.push(v.x, v.y, v.z);
      v.fromBufferAttribute(attr.normal, i).applyNormalMatrix(normal);
      out.norm.push(v.x, v.y, v.z);
      out.rgb.push(r, green, b);
      out.uv.push(attr.uv?.getX(i) ?? 0, attr.uv?.getY(i) ?? 0);
    }
    if (g.index) {
      const indices = g.index.array;
      for (let i = 0; i < indices.length; i++) out.idx.push(offset + indices[i]);
    } else for (let i = 0; i < attr.position.count; i++) out.idx.push(offset + i);
    return this;
  }
  box(x, y, z, w, h, d, surface, ...rot) {
    return this.add(box, x, y, z, w, h, d, surface, ...rot);
  }
  round(x, y, z, w, h, d, r, surface, ...rot) {
    return this.add(
      geo(`r${w},${h},${d},${r}`, () => new RoundedBoxGeometry(w, h, d, 2, r)),
      x,
      y,
      z,
      1,
      1,
      1,
      surface,
      ...rot
    );
  }
  ball(x, y, z, w, h, d, surface, detail = 0, ...rot) {
    return this.add(
      geo('i' + detail, () => new T.IcosahedronGeometry(1, detail)),
      x,
      y,
      z,
      w,
      h,
      d,
      surface,
      ...rot
    );
  }
  tube(a, b, rad, surface, top = rad, sides = 8) {
    const delta = b.clone().sub(a),
      length = delta.length();
    if (length < 1e-6) return this;
    const mid = a.clone().lerp(b, 0.5),
      q = new T.Quaternion().setFromUnitVectors(up, delta.normalize());
    const k = Math.round((top / rad) * 100) / 100;
    return this.add(
      geo('c' + k + '-' + sides, () => new T.CylinderGeometry(k, 1, 1, sides)),
      mid.x,
      mid.y,
      mid.z,
      rad,
      length,
      rad,
      surface,
      q
    );
  }
  ring(x, y, z, r, t, surface, rx = 0, ry = 0, rz = 0, seg = 36) {
    return this.add(
      geo(`t${r},${t},${seg}`, () => new T.TorusGeometry(r, t, 7, seg)),
      x,
      y,
      z,
      1,
      1,
      1,
      surface,
      rx,
      ry,
      rz
    );
  }
  face(points, surface, uv) {
    const out = this.bucket(surface);
    const offset = out.pos.length / 3;
    const pts = points.map((p) => (p.isVector3 ? p.clone() : V(...p)).applyMatrix4(this.matrix));
    const n = V().subVectors(pts[1], pts[0]).cross(V().subVectors(pts[2], pts[0])).normalize();
    for (let i = 0; i < pts.length; i++) {
      out.pos.push(pts[i].x, pts[i].y, pts[i].z);
      out.norm.push(n.x, n.y, n.z);
      out.rgb.push(whiteColor.r, whiteColor.g, whiteColor.b);
      out.uv.push(
        ...(uv?.[i] ||
          [
            [0, 0],
            [1, 0],
            [1, 1],
            [0, 1],
          ][i] || [0, 0])
      );
      if (i > 1) out.idx.push(offset, offset + i - 1, offset + i);
    }
    return this;
  }
  finish(parent, shadow = true, receive = true) {
    const group = new T.Group();
    for (const [material, data] of this.groups) {
      const g = new T.BufferGeometry();
      for (const [attr, arr, size] of [
        ['position', data.pos, 3],
        ['normal', data.norm, 3],
        ['color', data.rgb, 3],
        ['uv', data.uv, 2],
      ]) {
        if (attr === 'color' && !material.vertexColors) continue;
        if (attr === 'uv' && !material.map) continue;
        g.setAttribute(attr, new T.Float32BufferAttribute(arr, size));
      }
      g.setIndex(data.idx);
      g.computeBoundingSphere();
      const m = new T.Mesh(g, material);
      m.castShadow = shadow && !material.isMeshBasicMaterial;
      m.receiveShadow = receive;
      group.add(m);
    }
    this.groups.clear();
    if (parent) parent.add(group);
    return group;
  }
}
export const basic = (color, map = null, opts = {}) =>
  new T.MeshBasicMaterial({ color, map, side: T.DoubleSide, ...opts });
export const standard = (color, metalness = 0.1, roughness = 0.6, opts = {}) =>
  new T.MeshStandardMaterial({ color, metalness, roughness, side: T.DoubleSide, ...opts });
export function radial() {
  return texture(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [p, a] of [
      [0, 1],
      [0.22, 0.6],
      [0.62, 0.13],
      [1, 0],
    ])
      g.addColorStop(p, `rgba(255,255,255,${a})`);
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
}
export function flare(map, hex, w, h, opacity) {
  const m = new T.SpriteMaterial({
    color: hex,
    map,
    opacity,
    blending: T.AdditiveBlending,
    depthWrite: false,
    transparent: true,
  });
  const sprite = new T.Sprite(m);
  sprite.scale.set(w, h, 1);
  return sprite;
}
export function disposeScene(scene) {
  const resources = new Set();
  scene.traverse((obj) => {
    if (obj.isLight) obj.shadow?.dispose();
    if (obj.isInstancedMesh) obj.dispose();
    if (obj.geometry && !obj.isSprite) resources.add(obj.geometry);
    if (obj.material) {
      resources.add(obj.material);
      if (obj.material.map) resources.add(obj.material.map);
    }
  });
  for (const res of resources) res.dispose();
  scene.environment?.dispose();
}
