import { component } from '../engine/components.js';
import Engineering from '../js/engineering.js';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import tracks from '../js/routes.js';
import Racing from '../js/racing.js';
import { Car, carMaterials } from '../engine/car.js';
import { Director, Effects, length as filmLength } from '../engine/director.js';
import { T, V, frame, basic, disposeScene } from '../engine/kit.js';
import { piers } from '../engine/road.js';
import { landmarks } from '../engine/landscape.js';

// Texture drawing is checked in the browser. Only the geometry is needed here.
const stub = {
  fill() {},
  roundRect() {},
  beginPath() {},
  arc() {},
  stroke() {},
  fillRect() {},
  strokeRect() {},
  fillText() {},
  createLinearGradient() {
    return { addColorStop() {} };
  },
};
function withCanvas(draw) {
  const previous = globalThis.document;
  try {
    globalThis.document = { createElement: () => ({ getContext: () => stub }) };
    return draw();
  } finally {
    if (previous === undefined) delete globalThis.document;
    else globalThis.document = previous;
  }
}
const volume = new T.Box3(V(-7.3, 0.24, -3.1), V(7.3, 4.3, 3.1));
function clearance(track, chunks) {
  // Map the road envelope into a spatial grid. Check actual triangles, not just
  // their vertices: a whole tunnel roof could otherwise span the driving lane.
  const buckets = new Map(),
    hits = new Map(),
    tri = new T.Triangle();
  const key = (x, z) => x * 65536 + z;
  for (let d = 0; d <= track.length + 30; d += 6) {
    const f = frame(track, d),
      o = f.at(0, track.jump(d)),
      q = f.q.clone().invert();
    const id = key(Math.floor(o.x / 24), Math.floor(o.z / 24));
    if (!buckets.has(id)) buckets.set(id, []);
    buckets.get(id).push({ d, o, q });
  }
  const a = V(),
    b = V(),
    c = V();
  for (const [mid, group] of chunks)
    for (const mesh of group.children) {
      const g = mesh.geometry,
        pos = g.attributes.position,
        index = g.index.array;
      for (let i = 0; i < index.length; i += 3) {
        a.fromBufferAttribute(pos, index[i]);
        b.fromBufferAttribute(pos, index[i + 1]);
        c.fromBufferAttribute(pos, index[i + 2]);
        const x0 = Math.min(a.x, b.x, c.x) - 10,
          x1 = Math.max(a.x, b.x, c.x) + 10;
        const z0 = Math.min(a.z, b.z, c.z) - 10,
          z1 = Math.max(a.z, b.z, c.z) + 10;
        for (let x = Math.floor(x0 / 24); x <= Math.floor(x1 / 24); x++)
          for (let z = Math.floor(z0 / 24); z <= Math.floor(z1 / 24); z++) {
            const samples = buckets.get(key(x, z));
            if (!samples) continue;
            for (const { d, o, q } of samples) {
              if (o.x < x0 || o.x > x1 || o.z < z0 || o.z > z1 || Math.abs(mid - d) > 830 || hits.has(d)) continue;
              tri.a.copy(a).sub(o).applyQuaternion(q);
              tri.b.copy(b).sub(o).applyQuaternion(q);
              tri.c.copy(c).sub(o).applyQuaternion(q);
              if (volume.intersectsTriangle(tri))
                hits.set(
                  d,
                  `at ${d}m, chunk ${mid}, color ${g.attributes.color ? new T.Color().fromBufferAttribute(g.attributes.color, index[i]).getHexString() : 'material'}`
                );
            }
          }
      }
    }
  return [...hits.values()];
}
for (const track of tracks) {
  test(`${track.name}: scenery clears the driving envelope`, (t) => {
    const w = {
      track,
      chunks: [],
      scene: new T.Scene(),
      animate: [],
      colorMat: new T.MeshLambertMaterial({ vertexColors: true }),
      glow: new T.Texture(),
      bulb: (hex) => basic(hex),
    };
    t.after(() => disposeScene(w.scene));
    withCanvas(() => landmarks(w));
    piers(w);
    const hits = clearance(track, w.chunks);
    assert.equal(hits.length, 0, hits.slice(0, 12).join('; '));
    assert.ok(w.animate.length > 0, 'missing animated landmarks');
  });
}

test('all twenty body variants have eight detachable meshes and a finite 3D pose', (t) => {
  globalThis.Racing = Racing;
  t.after(() => delete globalThis.Racing);
  withCanvas(() => {
    for (const track of [tracks[0], tracks[5]]) {
      const w = {
        track,
        scene: new T.Scene(),
        carMats: carMaterials(),
        glow: new T.Texture(),
        fire: basic(0xffffff),
        bulb: (hex) => basic(hex),
      };
      try {
        for (let i = 0; i < Racing.models.length; i++) {
          const race = (w.race = new Racing.Race({
            track: track.id,
            model: i,
            toyModel: i,
            build: { parts: Object.fromEntries(Engineering.items.map((it) => [it.id, 2])) },
          }));
          const car = new Car(w, i % 6, -1, false, i);
          const p = race.player;
          p.v = 66;
          p.z = track.toy ? 698 : 350;
          car.update(p, 0.1, 0.1);
          car.root.updateMatrixWorld(true);
          assert.equal(car.parts.length, 8);
          car.parts.forEach((part, k) =>
            assert.ok(part.children.length > 0, `${race.vehicleName}: ${Racing.parts[k]}`)
          );
          car.root.traverse((obj) => assert.ok(obj.matrixWorld.elements.every(Number.isFinite)));
          const effects = new Effects(w, car);
          race.hit(-0.45, 0.67, 3);
          effects.update(p, 0.02, false);
          assert.equal(effects.debris.length, race.impacts[0].lost.length);
          assert.equal(car.parts[3].visible, false);
          assert.ok(effects.debris.every((item) => item.g.position.distanceTo(car.root.position) < 5));
        }
      } finally {
        disposeScene(w.scene);
      }
    }
  });
});
function cameraRig(track) {
  const camera = new T.PerspectiveCamera(54, 16 / 9, 0.1, 1290),
    director = new Director(camera);
  const race = new Racing.Race({ track: track.id }),
    p = race.player;
  race.countdown = 0;
  p.v = 58;
  const pass = { stretch: {}, impact: {}, boost: {}, fade: {} };
  function tick(reduce = false) {
    race.time += 1 / 60;
    director.chase({ track, race }, p, frame(track, p.z), 1 / 60, reduce, pass);
  }
  return { camera, director, race, p, pass, tick };
}
test('finish has exactly two 1.6 s angles, both crossing the stripe on beat three', () => {
  const { director } = cameraRig(tracks[0]);
  assert.equal(filmLength, 3.2);
  for (const speed of [5, 60, 110]) {
    let lastShot = -1,
      lastOffset = -Infinity;
    for (let i = 0; i <= 320; i++) {
      const [shot, offset] = director.shot(i / 100, speed);
      assert.equal(shot, i < 160 ? 0 : 1);
      assert.ok(Math.abs(offset) < 2);
      if (shot === lastShot) assert.ok(offset > lastOffset);
      if (i === 80 || i === 240) assert.ok(Math.abs(offset) < 1e-9);
      lastShot = shot;
      lastOffset = offset;
    }
  }
});
test('the aerial replay clears the finish crossbar before climbing', () => {
  for (const track of tracks) {
    const { director, camera, race, p, pass } = cameraRig(track);
    const line = frame(track, track.length);
    for (let ms = 1600; ms <= 3200; ms += 10) {
      const time = ms / 1000;
      const [shot, offset] = director.shot(time, p.v);
      p.z = track.length + p.v * offset;
      director.film({ track, race }, frame(track, p.z), p, time, shot, pass);
      const lens = camera.position.clone().sub(line.o);
      if (Math.abs(lens.dot(line.f)) < 1.5) assert.ok(lens.dot(line.n) < 5.5, `${track.name}: ${ms}`);
    }
    assert.ok(camera.position.clone().sub(line.o).dot(line.n) > 8);
  }
});
test('boost and impact lenses ease into and out of the chase camera', () => {
  const { camera, race, p, pass, tick } = cameraRig(tracks[0]);
  for (let i = 0; i < 120; i++) tick();
  const fov = camera.fov;
  p.boost = true;
  tick();
  assert.ok(camera.fov > fov && camera.fov < fov + 1);
  for (let i = 0; i < 60; i++) tick();
  assert.ok(camera.fov > fov + 12);
  p.boost = false;
  for (let i = 0; i < 150; i++) tick();
  assert.ok(Math.abs(camera.fov - fov) < 0.02);
  race.hit(-0.4, 0.8, 3);
  tick();
  assert.ok(pass.impact.value > 0);
  tick(true);
  assert.equal(pass.impact.value, 0);
  for (let i = 0; i < 120; i++) tick();
  assert.equal(pass.impact.value, 0);
});
test('the three lenses follow the toy loop and barrel roll without orientation flips', () => {
  const track = tracks[5];
  for (const lens of [0, 1, 2]) {
    const { camera, director, p, tick } = cameraRig(track);
    director.cam = lens;
    for (let i = 0; i < 120; i++) tick();
    const last = camera.quaternion.clone();
    for (p.z = 0; p.z < track.length; p.z += 1) {
      tick();
      assert.ok(last.angleTo(camera.quaternion) < 0.16, `lens ${lens} at ${p.z}m`);
      last.copy(camera.quaternion);
    }
  }
});

test('every hardware variant is a distinct metallic solid, including electric-specific hardware', () => {
  const shapes = new Set();
  for (const electric of [false, true])
    for (const item of Engineering.catalog(electric ? 9 : 0)) {
      if (electric && !['engine', 'boost', 'exhaust'].includes(item.id)) continue;
      for (const level of [0, 1, 2]) {
        const g = component(item.id, level, electric),
          hash = createHash('sha256');
        let triangles = 0,
          metal = false;
        g.traverse((obj) => {
          if (!obj.geometry) return;
          const pos = obj.geometry.attributes.position.array;
          assert.ok(pos.every(Number.isFinite), item.id);
          hash.update(new Uint8Array(pos.buffer));
          triangles += obj.geometry.index.count / 3;
          if (obj.material.metalness > 0.4) metal = true;
        });
        const signature = hash.digest('hex');
        assert.ok(triangles > 100 && metal && g.userData.radius > 0, item.name);
        assert.ok(!shapes.has(signature), item.name + ' ' + level);
        shapes.add(signature);
        disposeScene(g);
      }
    }
  assert.equal(shapes.size, 66);
});

test('upgraded chassis animates four wheel links independently; the body and chase camera isolate rough ground', (t) => {
  globalThis.Racing = Racing;
  t.after(() => delete globalThis.Racing);
  withCanvas(() => {
    const track = tracks[0],
      leg = track.legs.find((l) => l.kind === 'rough');
    function run(build) {
      const race = new Racing.Race({ mode: 1, build });
      race.countdown = 0;
      const w = {
        track,
        race,
        scene: new T.Scene(),
        carMats: carMaterials(),
        glow: new T.Texture(),
        fire: basic(0xffffff),
        bulb: (hex) => basic(hex),
      };
      const car = new Car(w, 0),
        p = race.player,
        director = new Director(new T.PerspectiveCamera(54, 16 / 9, 0.1, 1290));
      p.v = 50;
      let body = 0,
        camera = 0,
        delta = 0;
      const pass = { stretch: {}, impact: {}, boost: {}, fade: {} };
      for (let z = leg.start - 8; z < leg.end + 16; z += 50 / 120) {
        p.z = z;
        race.time += Racing.step;
        const ride = Engineering.rideStep(p.ride, race.tune, track, p, Racing.step);
        const f = car.update(p, race.time, Racing.step);
        director.chase(w, p, f, Racing.step, false, pass);
        const smooth = f.o.y - track.bump(z);
        const slope = f.pitch - (track.bump(z + 1) - track.bump(z - 1)) * 0.5;
        body += (car.shell.getWorldPosition(V()).y - 0.026 - smooth) ** 2;
        camera += (director.camera.position.y - smooth - 2.876 + 7.51 * Math.sin(slope)) ** 2;
        delta = Math.max(delta, Math.abs(car.struts[0].scale.y - car.struts[2].scale.y));
        assert.equal(car.struts.length, 4);
        car.wheels.forEach((wheel, i) =>
          assert.ok(Math.abs(wheel.position.y - wheel.userData.r - ride.wheels[i]) < 1e-7)
        );
      }
      assert.ok(delta > 0.05);
      disposeScene(w.scene);
      return { body, camera };
    }
    const a = run(null),
      b = run({ parts: { damper: 2 }, values: { compression: 5.4, rebound: 6.6 } });
    assert.ok(b.body < a.body && b.camera < a.camera, JSON.stringify([a, b]));
  });
});

test('severe contact animates fragments from both rigs and expires all burst particles', (t) => {
  globalThis.Racing = Racing;
  t.after(() => delete globalThis.Racing);
  withCanvas(() => {
    const race = new Racing.Race(),
      w = {
        track: race.track,
        race,
        scene: new T.Scene(),
        carMats: carMaterials(),
        glow: new T.Texture(),
        fire: basic(0xffffff),
        bulb: (hex) => basic(hex),
      };
    const hero = new Car(w, 0),
      rival = new Car(w, 1, 0, false, 1),
      fx = new Effects(w, hero, [rival]);
    const a = race.ai[0],
      p = race.player;
    Object.assign(p, { v: 76, z: 116 });
    Object.assign(a, { x: 0, z: 120, v: 42 });
    race.collide(a, 0, 4);
    hero.update(p, 0.1, 0.1);
    rival.update(a, 0.1, 0.1);
    race.time = 0.135;
    fx.update(p, 0.02, false);
    assert.ok(!hero.parts[0].visible && !rival.parts[1].visible);
    assert.equal(fx.debris.length, race.impacts[0].lost.length + race.impacts[0].other.lost.length);
    const burst = fx.burst;
    assert.ok(burst.group.visible && burst.streaks.count > 60 && burst.cloud.some((c) => c.obj.visible));
    const peak = burst.light.intensity;
    burst.draw(race.time, true);
    assert.ok(burst.light.intensity < peak);
    for (let j = 0; j < 205; j++) {
      race.time += 1 / 60;
      fx.update(p, 1 / 60, false);
    }
    assert.equal(burst.group.visible, false);
    assert.equal(burst.light.intensity, 0);
    assert.equal(fx.debris.length, 0);
    assert.ok(fx.particles.every((p) => !p.visible));
    disposeScene(w.scene);
  });
});
