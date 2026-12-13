import { T, V, PI, lerp, clamp, frame, rand, basic, flare } from './kit.js';
import { ImpactBurst } from './burst.js';
// Critically damped channels retain velocity on changes of throttle, boost and brake.
class Spring {
  constructor(x = 0) {
    this.x = x;
    this.v = 0;
  }
  apply(target, w, dt) {
    const a = this.x - target,
      b = this.v + w * a,
      e = Math.exp(-w * dt);
    this.v = (this.v - w * b * dt) * e;
    return (this.x = target + (a + b * dt) * e);
  }
}
const ease = (t) => {
  t = clamp(t);
  return t * t * (3 - 2 * t);
};
// Two four-beat bars at 150 BPM. Cut on the second downbeat.
export const length = 8 * (60 / 150);
const cut = length / 2;
export class Director {
  constructor(camera) {
    this.camera = camera;
    this.x = new Spring();
    this.angle = new Spring(49);
    this.zoom = new Spring();
    this.throttle = new Spring();
    this.yaw = new Spring();
    this.steer = new Spring();
    this.front = new Spring();
    this.far = new Spring();
    this.cam = 0;
    this.lastSpeed = 0;
    this.boost = 0;
    this.kick = 0;
  }
  aim(pos, target, up, fov, roll = 0) {
    const c = this.camera;
    c.position.copy(pos);
    c.up.copy(up);
    c.lookAt(target);
    c.rotateZ(roll);
    c.fov = Math.min(95, fov + Math.max(0, 1.23 - c.aspect) * 18);
    c.updateProjectionMatrix();
  }
  chase(world, p, f, dt, reduce, pass) {
    const { track, race } = world;
    const a = clamp((p.v - this.lastSpeed) / Math.max(dt, 0.001) / 18, -1, 1);
    this.lastSpeed = p.v;
    const v = clamp(p.v / 78),
      thrust = p.boost || p.pad > 0,
      throttle = this.throttle.apply(a, 7, dt);
    const boost = this.zoom.apply(thrust ? 1 : 0, thrust ? 12 : 6, dt);
    this.boost = boost;
    const impact = race.impacts.at(-1),
      age = impact ? race.time - impact.time : 100;
    const strength = impact?.severity || 0;
    this.kick = age > 1.56 || reduce ? 0 : strength * (1 - Math.exp(-age * 31)) * Math.exp(-age * 3.86);
    const kick = this.kick,
      side = impact?.side || 0;
    const full = reduce ? 0.21 : 1;
    const steer = this.steer.apply(p.steer * clamp(p.v / 22), 8, dt),
      turn = this.yaw.apply(track.curve(p.z + 18), 6, dt);
    const far = this.far.apply(this.cam === 1 ? 1 : 0, 6.4, dt),
      hood = this.front.apply(this.cam === 2 ? 1 : 0, 7, dt);
    const fov = this.angle.apply(
      49 + full * (10 * v + 3.6 * Math.max(-0.5, throttle) + boost * 14 + 2 * p.drift) + far * 4 + hood * 13,
      12,
      dt
    );
    const x = this.x.apply(p.x * 6.6, 14, dt);
    const rise = track.jump(p.z),
      next = frame(track, p.z + 13);
    const air = rise * 0.887 + (track.jump(p.z + 6) + track.jump(p.z - 6)) * 0.054;
    const pitch = clamp((track.jump(p.z + 7) - track.jump(p.z - 7)) / 14, -0.28, 0.28);
    const coast = 1.21 * turn * v + 0.72 * steer * p.drift;
    const road = track.bump(p.z),
      slope = (track.bump(p.z + 1) - track.bump(p.z - 1)) * 0.5;
    const rough = -road + (road + (p.ride?.heave || 0)) * full * 0.82;
    const correction = -slope + (slope + (p.ride?.pitch || 0)) * full * 0.74;
    const distance = lerp(7.51 + far * 2.34 + 0.364 * boost * full, -1.14, hood);
    // Rise over the spoiler and roof while changing lenses. Settle in front of
    // the windscreen, including on the tall pickup and its giant-wheel variant.
    const hoodHeight = race.model === 4 ? 2.02 : track.toy ? 1.73 : 1.52;
    const height = lerp(2.876 + far * 1.48 - boost * 0.31 * full, hoodHeight, hood) + 5.8 * hood * (1 - hood);
    const pos = f.at(
      lerp(x - coast * 0.46, p.x * 6.6, hood) + kick * side * (0.81 + Math.sin(age * 39) * 0.426),
      height + air + rough - distance * correction - distance * pitch * 0.56 + kick * Math.sin(age * 48) * 0.51,
      -distance + kick * 1.51
    );
    const target = f.at(
      lerp(x, p.x * 6.6, hood) + coast * 0.43 + kick * side * 0.34,
      1.025 + air + rough + correction * 6.1 + pitch * 5.2 + hood * (hoodHeight - 1.18),
      6.1
    );
    target.addScaledVector(next.f.clone().sub(f.f), 1.51);
    const normal = f.n.clone().lerp(next.n, 0.119).normalize();
    const bank =
      (steer * 0.023 + turn * 0.019 + steer * p.drift * 0.031) * full + kick * side * 0.116 * Math.sin(age * 26);
    const intro = ease((race.countdown - 1.15) / 1.85);
    if (intro > 0 && !reduce) {
      const theta = intro * 0.61;
      pos
        .addScaledVector(f.r, Math.sin(theta) * distance)
        .addScaledVector(f.f, (1 - Math.cos(theta)) * distance)
        .addScaledVector(f.n, -intro * 1.46);
      target.lerp(f.at(0, 0.74, 1.35), intro);
    }
    this.aim(pos, target, normal, fov - 7 * kick, -bank);
    pass.stretch.value = full * (v ** 2 * 0.027 + boost * 0.09) + kick * 0.14;
    pass.impact.value = kick;
    pass.boost.value = boost * full;
    pass.fade.value = 0;
  }
  // Each angle hits the line on beat three. Ease the footage into slow motion
  // around the stripe, then accelerate out, staying inside the recorded samples.
  shot(elapsed, speed) {
    const shot = elapsed < cut ? 0 : 1;
    const u = 2 * clamp(elapsed / cut - shot) - 1;
    return [shot, (u * (9 + 6 * u * u)) / Math.max(speed, 9)];
  }
  film(world, f, p, t, shot, pass) {
    const x = p.x * 6.6;
    // Pick the camera side once from the crossing, even if the car changes lanes.
    const side = world.race.player.x > 0 ? -1 : 1;
    if (shot === 0) {
      const line = frame(world.track, world.track.length);
      const pos = line.at(side * 7.23, 1.12 + 0.28 * t, 7.2);
      const obj = f.at(x, 0.716, 0.253);
      this.aim(pos, obj, f.n, clamp((32 * 11.75) / pos.distanceTo(obj), 18, 56));
    } else {
      const k = ease((t - cut) / cut);
      // Keep the lens below the finish gantry until both it and the car have
      // cleared it. Use replay position rather than time for slow crossings.
      const forward = 5.42 - 10 * k;
      const clearance = p.z - world.track.length + Math.min(0, forward);
      const height = 4.35 + 0.91 * k + 3.87 * ease((clearance - 1.5) / 6);
      this.aim(f.at(x + side * (5.68 + 1.85 * k), height, forward), f.at(x, 0.649, 0.52), f.n, 34 + 6 * k, -0.076);
    }
    pass.impact.value = 0;
    pass.stretch.value = 0.013;
    pass.boost.value = 0;
    pass.fade.value = 0.45 * clamp(1 - Math.abs(t - cut) / 0.075);
  }
}
export class Effects {
  constructor(w, car, rivals = []) {
    this.rivals = rivals;
    this.world = w;
    this.car = car;
    this.debris = [];
    this.last = -1;
    this.particles = [];
    this.smoke = [];
    this.decals = [];
    this.count = 0;
    this.r = rand(789);
    this.pool = new T.Group();
    w.scene.add(this.pool);
    this.burst = new ImpactBurst(w, this.pool);
    const spark = new T.Mesh(new T.BoxGeometry(0.034, 0.041, 0.381), w.bulb(0xff9a16, 4));
    const piece = new T.Mesh(new T.BoxGeometry(1, 1, 1), car.paint);
    for (let i = 0; i < 64; i++) {
      const m = (i < 46 ? spark : piece).clone();
      m.visible = false;
      this.pool.add(m);
      this.particles.push(m);
    }
    for (let i = 0; i < 32; i++) {
      const s = flare(w.glow, 0xbbc6d4, 1, 1, 0);
      s.material.blending = T.NormalBlending;
      s.visible = false;
      this.pool.add(s);
      this.smoke.push(s);
    }
    const skid = new T.Mesh(
      new T.PlaneGeometry(0.223, 1.75),
      basic(0x110f19, null, { transparent: true, opacity: 0.54, depthWrite: false })
    );
    for (let i = 0; i < 112; i++) {
      const m = skid.clone();
      m.visible = false;
      this.decals.push(m);
      this.pool.add(m);
    }
  }
  hit(event, rest = false, car = this.car) {
    const { world: w } = this;
    if (event.other && this.rivals[event.other.i]) this.hit(event.other, rest, this.rivals[event.other.i]);
    if (!rest && event.blast) this.burst.trigger(event);
    const r = this.r,
      f = frame(w.track, event.z);
    car.root.updateMatrixWorld(true);
    for (const k of event.lost) {
      const part = car.parts[k];
      part.visible = false;
      if (rest) continue;
      const fragment = part.clone();
      fragment.visible = true;
      const center = new T.Box3().setFromObject(fragment).getCenter(V());
      const g = new T.Group();
      g.position.copy(center).applyMatrix4(part.matrixWorld);
      g.quaternion.copy(car.shell.getWorldQuaternion(new T.Quaternion()));
      fragment.position.sub(center);
      g.add(fragment);
      this.pool.add(g);
      this.debris.push({
        g,
        vel: f.f
          .clone()
          .multiplyScalar(event.speed * 0.56)
          .addScaledVector(f.n, 5.1 + 3 * r())
          .addScaledVector(f.r, -event.side * 4.9),
        f,
        age: 0,
      });
    }
    if (rest || car !== this.car) return;
    const dir = event.side;
    for (let j = 0; j < this.particles.length; j++) {
      const obj = this.particles[j];
      obj.visible = true;
      const contact = event.part === 0 ? 2.12 : event.part === 1 ? -2.12 : 0;
      obj.position.copy(
        f.at(event.x * 6.6 + dir * (contact ? 0.53 : 1), 0.28 + r() * 0.41, contact + r() * 1.24 - 0.62)
      );
      const velocity = f.f
        .clone()
        .multiplyScalar(event.speed * (0.09 + r() * 0.63))
        .addScaledVector(f.r, -dir * r() * 9)
        .addScaledVector(f.n, r() * 9);
      obj.userData = { velocity, f, life: r() * 0.58 + 0.32 };
      if (j < 46) {
        obj.lookAt(obj.position.clone().add(velocity));
        obj.scale.z = 0.6 + r() * 1.54;
      } else obj.scale.set(r() * 0.19 + 0.07, r() * 0.16 + 0.04, r() * 0.24 + 0.047);
    }
  }
  update(p, dt, reduce) {
    const { world: w, car, r } = this;
    const e = w.race.impacts;
    while (this.last < e.length - 1) {
      this.last++;
      this.hit(e[this.last], w.race.time - e[this.last].time > 0.52);
    }
    this.burst.draw(w.race.time, reduce);
    for (let j = this.debris.length - 1; j >= 0; j--) {
      const a = this.debris[j],
        v = a.vel,
        m = a.g;
      a.age += dt;
      v.addScaledVector(a.f.n, -17 * dt);
      m.position.addScaledVector(v, dt);
      m.rotateX(dt * 6);
      m.rotateZ(dt * 9);
      const h = m.position.clone().sub(a.f.o).dot(a.f.n);
      if (h < 0.153 && v.dot(a.f.n) < 0) {
        m.position.addScaledVector(a.f.n, 0.16 - h);
        v.addScaledVector(a.f.n, -1.46 * v.dot(a.f.n)).multiplyScalar(0.79);
      }
      if (a.age > 3) {
        m.removeFromParent();
        this.debris.splice(j, 1);
      }
    }
    for (let j = 0; j < this.particles.length; j++) {
      const m = this.particles[j];
      if (!m.visible) continue;
      const { velocity, f } = m.userData;
      velocity.addScaledVector(f.n, -dt * 14);
      m.position.addScaledVector(velocity, dt);
      if (j > 45) {
        m.rotateX(dt * 14);
        m.rotateY(dt * 9);
      }
      if ((m.userData.life -= dt) <= 0) m.visible = false;
    }
    for (const m of this.smoke) {
      if (!m.visible) continue;
      m.userData.age += dt;
      const a = m.userData.age;
      m.scale.setScalar(0.6 + 2.97 * a);
      m.position.y += dt * 1.1;
      m.material.opacity = 0.62 * clamp(1 - a * 1.25);
      if (a > 0.8) m.visible = false;
    }
    if ((p.drift > 0.24 || p.off || (p.brake && p.v > 43)) && p.v > 7 && w.track.jump(p.z) < 0.05) {
      if (!reduce && r() < dt * 42) {
        for (const s of [-1, 1]) {
          const m = this.smoke[this.count++ % this.smoke.length];
          m.visible = true;
          m.position.copy(car.wheels[s < 0 ? 2 : 3].getWorldPosition(V()));
          m.userData.age = 0;
          m.material.color.setHex(p.off ? 0xd5ba93 : 0xc8d1e1);
        }
      }
      for (let z = Math.max(this.mark ?? 0, p.z - 9); z <= p.z; z += 1.22) {
        const f = frame(w.track, z - 1.38);
        for (const side of [-1, 1]) {
          const m = this.decals.shift();
          this.decals.push(m);
          m.visible = true;
          m.position.copy(f.at(p.x * 6.6 + side * 0.89, 0.051));
          m.quaternion.copy(f.q);
          m.rotateX(-PI / 2);
        }
        this.mark = z + 1.22;
      }
    } else this.mark = p.z;
  }
}
