// Fixed-step simulation. Distances and speeds are metres and m/s; x is in road half-widths.
const Racing = (() => {
  const step = 1 / 120;
  const clamp = (n, min = 0, max = 1) => Math.max(min, Math.min(n, max));
  const mix = (a, b, t) => a + (b - a) * t;
  const damp = (a, b, s, dt) => mix(a, b, 1 - Math.exp(-s * dt));
  const tracks = typeof module !== 'undefined' ? require('./routes.js') : Courses;
  // Region order matches the plan-view HUD and the detachable meshes in the car rig.
  const parts = ['前杠', '尾翼', '左侧裙', '右侧裙', '左前轮', '右前轮', '左后轮', '右后轮'];
  const functions = ['加速', '氮气', '极速', '极速', '转向', '转向', '抓地', '抓地'];
  function losses(d) {
    return [d[0] * 0.19, d[1] * 0.32, (d[2] + d[3]) * 0.067, (d[4] + d[5]) * 0.092, (d[6] + d[7]) * 0.083];
  }
  const E = typeof module !== 'undefined' ? require('./engineering.js') : Engineering;
  function damageZone(car, part, side, severity) {
    const d = car.damage;
    const neighbor = part < 2 ? 4 + part * 2 + side : part < 4 ? (car.drift > 0.32 ? 6 : 4) + side : 2 + (part % 2);
    const lost = [];
    for (const k of [part, neighbor]) {
      const before = d[k];
      d[k] = clamp(before + severity * (part === k ? 1 : 0.42));
      if (before < 0.24 && d[k] >= 0.24) {
        lost.push(k);
        car.missing |= 1 << k;
      }
    }
    car.loss = losses(d);
    car.hit = 0.53;
    return lost;
  }
  const integrity = (car) => Math.round(100 - car.damage.reduce((a, b) => a + b, 0) * 12.5);
  const models = [
    ['KAZE 86', '街头跑车', 'BLAZE V8', '外露引擎'],
    ['VELA RX', '楔形超跑', 'VIPER IX', '刃翼跑车'],
    ['BISON 70', '美式肌肉', 'THUNDER 70', '机械增压'],
    ['MICA RS', '拉力掀背', 'ROCKET RS', '短轴弹射'],
    ['NOMAD X', '越野皮卡', 'STOMPER X', '巨轮皮卡'],
    ['LYNX F1', '方程式', 'DART F1', '方程飞箭'],
    ['PIPER S', '复古敞篷', 'SPARK S', '复古热杆'],
    ['RAVEN LM', '耐力原型', 'JET LM', '喷气原型'],
    ['COBALT D', '旅行赛车', 'COMET D', '冲浪旅行车'],
    ['HALO E', '电动概念', 'ORBIT E', '磁轨飞船'],
  ];
  function modelName(index, toy) {
    return models[index][toy ? 2 : 0];
  }
  function allocate(playerModel) {
    const pool = models.map((_, i) => i).filter((i) => i !== playerModel);
    for (let j = pool.length - 1; j > 0; j--) {
      const k = Math.floor(Math.random() * (j + 1));
      [pool[j], pool[k]] = [pool[k], pool[j]];
    }
    return pool.map((model) => ({ model, paint: Math.floor(Math.random() * 6) }));
  }
  const names = ['REN', 'NOVA', 'KAI', 'YUKI', 'RAI', 'LYNX', 'SORA'];
  function time(t) {
    if (!Number.isFinite(t)) return '--:--.---';
    const ms = Math.round(t * 1000),
      pad = (n) => String(n).padStart(2, '0');
    return `${pad(Math.floor(ms / 60000))}:${pad(Math.floor(ms / 1000) % 60)}.${String(ms % 1000).padStart(3, '0')}`;
  }
  class Race {
    constructor({
      track = 0,
      builds = {},
      build = null,
      paint = 0,
      mode = 0,
      difficulty = 1,
      ghost = null,
      model = 0,
      toyModel = 0,
    } = {}) {
      this.track = tracks[track];
      this.model = this.track.toy ? toyModel : model;
      const rivals = allocate(this.model);
      this.ghostStyle = rivals.at(-1);
      this.tune = E.setup(build ?? builds[E.key(this.model, this.track.toy)], this.model, this.track.toy);
      this.blastCooldown = 0;
      this.paint = paint;
      this.mode = mode;
      this.difficulty = difficulty;
      this.time = 0;
      this.countdown = 3;
      this.done = false;
      this.hudTime = 0;
      this.lastCount = 4;
      this.player = {
        ...E.driveState(),
        ride: E.suspension(),
        missing: 0,
        damage: Array(8).fill(0),
        x: 0,
        z: 0,
        v: 0,
        steer: 0,
        lat: 0,
        nitro: 58,
        boost: false,
        drift: 0,
        drifting: false,
        pad: 0,
        brake: false,
        hit: 0,
        off: false,
        slip: 0,
      };
      this.ai = mode
        ? []
        : names.map((name, i) => ({
            name,
            i,
            ...rivals[i],
            x: [-0.57, 0.57, 0, 0.59, -0.56, 0.03, 0.61][i],
            z: 9 + (6 - i) * 6.5,
            v: 0,
            lat: 0,
            brake: false,
            steer: 0,
            hit: 0,
            passed: false,
            damage: Array(8).fill(0),
            loss: losses(Array(8).fill(0)),
            missing: 0,
            stun: 0,
          }));
      this.place = this.ai.length + 1;
      this.bestSpeed = 0;
      this.driftTime = 0;
      this.over = 0;
      this.nextPad = 0;
      this.rec = [];
      this.ghostData = mode ? ghost : null;
      this.ghost = null;
      this.ghostIndex = 0;
      this.delta = null;
      this.events = [];
      this.message = '';
      this.flash = 0;
      this.shake = 0;
      this.damage = this.player.damage;
      this.loss = this.player.loss = losses(this.damage);
      this.damageMessage = '';
      this.damageUntil = 0;
      this.impacts = [];
      this.frames = [];
      this.sampleTick = 0;
      this.vehicleName = modelName(this.model, this.track.toy);
    }
    notify(text, duration = 1.25) {
      this.hudTime = duration;
      this.message = text;
    }
    event(name) {
      this.events.push(name);
    }
    hit(x, amount, part, impact = 1, contact = null) {
      const p = this.player,
        side = x < 0 ? 1 : 0;
      part ??= side + 2;
      const severity = clamp((contact?.energy ?? (0.19 + p.v / 112) * impact) * this.tune.resistance, 0.06, 1);
      const speed = p.v;
      const lost = damageZone(p, part, side, severity);
      this.loss = p.loss;
      const region = [0, 1, 2, 2, 3, 3, 4, 4][part];
      this.damageMessage =
        parts[part] + '受损 · ' + functions[part] + ' −' + Math.round(100 * this.loss[region]) + '%';
      this.damageUntil = this.time + 2.7;
      const blast =
        !this.blastCooldown &&
        (contact ? contact.closing >= 22 : impact >= 1.04 && speed >= 75 && Math.abs(p.lat) > 0.68);
      if (blast) {
        this.blastCooldown = 2.6;
        this.event('blast');
      }
      this.impacts.push({
        time: this.time,
        id: this.impacts.length,
        part,
        lost,
        x: p.x,
        z: p.z,
        side: side ? 1 : -1,
        speed,
        severity,
        blast,
        other: contact?.other,
      });
      p.lat = x;
      p.v *= amount;
      this.shake = severity;
      this.flash = severity;
      this.event('hit');
    }
    collide(a, dx, dz) {
      const p = this.player,
        side = dx >= 0 ? 1 : -1;
      const front = dz > 0,
        axial = Math.abs(dz) > 2.85 && Math.abs(dx) < 0.245;
      // Measure closing speed along the contact, not the absolute speed of
      // either participant. Parallel cars shouldn't explode while drafting.
      const dv = p.v - a.v,
        lat = (p.lat - a.lat) * side * 6.6;
      const closing = axial ? Math.max(0, dv * Math.sign(dz)) : Math.hypot(Math.max(0, lat), dv * 0.49);
      const aligned = axial && closing > 1.2;
      if (!a.hit && Math.max(p.v, a.v) > 5 && (closing > 0.78 || !axial)) {
        const corner = Math.abs(dz) < 1.3 ? 2 : front ? 4 : 6;
        const playerPart = aligned ? (front ? 0 : 1) : corner + (side > 0 ? 1 : 0);
        const rivalPart = aligned ? (front ? 1 : 0) : (corner === 2 ? 2 : 10 - corner) + (side < 0 ? 1 : 0);
        const energy = clamp(0.108 + closing * 0.029, 0.1, 1);
        const other = {
          i: a.i,
          part: rivalPart,
          x: a.x,
          z: a.z,
          side: -side,
          speed: a.v,
          lost: damageZone(a, rivalPart, side < 0 ? 1 : 0, energy),
          severity: energy,
        };
        this.hit(-side * (0.37 + energy * 0.37), 1 - energy * (aligned ? 0.27 : 0.135), playerPart, 1, {
          other,
          energy,
          closing,
        });
        a.stun = closing >= 22 ? 1.05 : energy * 0.36;
        a.lat = side * (0.41 + energy * 0.37);
        a.v *= 1 - energy * (front ? 0.14 : 0.31);
        if (front && aligned) a.v += Math.min(7, closing * 0.21);
        this.rivalMessage = `${a.name} · ${parts[rivalPart]}受损 · 车况 ${integrity(a)}%`;
        this.rivalUntil = this.time + 2.42;
      }
      if (axial && front) {
        p.z = Math.min(p.z, a.z - 4.25);
        p.v = Math.min(p.v, a.v);
      } else if (axial && !front) {
        a.z = p.z - 4.25;
        a.v = Math.min(a.v, p.v);
      } else {
        a.x = clamp(a.x + side * 0.04, -0.92, 0.92);
        p.x = clamp(a.x - side * 0.307, -1.1, 1.1);
      }
    }
    sample(clock = this.time) {
      const cars = [this.player, ...this.ai].map((a) => ({
        x: a.x,
        z: a.z,
        v: a.v,
        lat: a.lat,
        steer: a.steer || 0,
        drift: a.drift || 0,
        brake: a.brake,
        boost: a.boost || a.pad > 0,
        missing: a.missing,
        damage: a.damage.slice(),
        ride: a.ride
          ? { heave: a.ride.heave, pitch: a.ride.pitch, roll: a.ride.roll, wheels: a.ride.wheels.slice() }
          : null,
      }));
      this.frames.push({ clock, cars });
    }
    // Finish the field with the same fixed-tick AI. No estimated times for slower competitors.
    finishField() {
      const clone = Object.assign(Object.create(Race.prototype), this, {
        player: { ...this.player },
        ai: this.ai.map((a) => ({ ...a })),
      });
      const origin = this.time;
      const field = [
        {
          name: '你',
          you: true,
          paint: this.paint,
          model: this.model,
          condition: integrity(this.player),
          time: origin,
        },
      ];
      for (let n = 1; n <= 180 * 120; n++) {
        clone.time = origin + n * step;
        clone.player.z += Math.max(8, clone.player.v) * step;
        if (clone.ai.length) clone.opponents(step, true);
        if (n % 4 === 0 && n <= 240) clone.sample();
        if (n >= 240 && clone.ai.every((a) => a.finish != null)) break;
      }
      for (const a of clone.ai)
        field.push({ name: a.name, paint: a.paint, model: a.model, condition: integrity(a), time: a.finish });
      this.standings = field.sort((a, b) => a.time - b.time);
      this.place = field.findIndex((a) => a.you) + 1;
    }
    replay(offset) {
      const t = this.time + offset,
        frames = this.frames;
      let j = 1;
      while (j < frames.length - 1 && frames[j].clock < t) j++;
      const a = frames[j - 1],
        b = frames[j];
      const u = clamp((t - a.clock) / Math.max(1e-6, b.clock - a.clock));
      return a.cars.map((v, i) => {
        const next = b.cars[i],
          car = { ...v };
        for (const key of ['x', 'z', 'v', 'lat', 'steer', 'drift']) car[key] = mix(v[key], next[key], u);
        if (v.ride && next.ride) {
          car.ride = { wheels: v.ride.wheels.map((y, j) => mix(y, next.ride.wheels[j], u)) };
          for (const key of ['heave', 'pitch', 'roll']) car.ride[key] = mix(v.ride[key], next.ride[key], u);
        }
        if (u === 1) {
          car.missing = next.missing;
          car.damage = next.damage;
        }
        return car;
      });
    }
    update(dt, input) {
      if (this.done) return;
      if (this.countdown > 0) {
        this.countdown = Math.max(0, this.countdown - dt);
        const count = Math.ceil(this.countdown);
        if (count !== this.lastCount) {
          this.event(count ? 'tick' : 'go');
          this.lastCount = count;
        }
        return;
      }
      const p = this.player,
        track = this.track,
        tune = this.tune;
      const q = track.curve(p.z),
        speed = p.v / 68;
      this.time += dt;
      this.hudTime -= dt;
      this.blastCooldown = Math.max(0, this.blastCooldown - dt);
      this.shake = clamp(this.shake - dt * 3.5);
      this.flash = clamp(this.flash - dt * 3.6);
      p.pad = Math.max(0, p.pad - dt);
      p.hit = Math.max(0, p.hit - dt);
      p.steer = damp(
        p.steer,
        input.turn,
        Math.abs(input.turn) > 0.05 ? 9 * tune.rack : 10 + tune.build.values.caster * 0.5,
        dt
      );
      const airborne = track.airborne(p.z);
      p.brake = input.brake && !airborne;
      p.drifting = !!(input.drift && !airborne && p.v > 21 && Math.abs(p.steer) > 0.18 && !p.off);
      p.drift = damp(p.drift, +p.drifting, p.drifting ? 6 : 4, dt);
      if (p.drifting) {
        const gain = dt * (8 + 16 * Math.abs(q));
        this.driftTime += dt;
        p.nitro = clamp(p.nitro + gain, 0, 100);
      }
      if (!input.boost || p.nitro <= 0) p.boost = false;
      if (input.boost && !p.boost && p.nitro >= 5 && p.v > 3 && !p.off) {
        p.boost = true;
        this.event('boost');
      }
      if (p.boost) p.nitro = clamp(p.nitro - tune.burn * dt, 0, 100);
      const boosting = p.boost || p.pad > 0;
      const throttle = input.gas || boosting;
      const [, turbo, drag, steering, tires] = this.loss;
      const top = tune.max * (1 - drag) + (boosting ? 21 * tune.boost * (1 - turbo) : 0);
      const grade = track.height(p.z + 1) - track.height(p.z);
      const ride = E.rideStep(p.ride, tune, track, p, dt, p.accel || 0);
      const grip = E.surface(tune, track, p.v, airborne ? 1 : ride.contact, tires, p.missing);
      p.grip = grip.grip;
      let acc = E.driveStep(p, tune, dt, throttle, boosting, grip.grip, this.loss);
      if (p.v > 4) acc -= grade * 5.2;
      if (track.jump(p.z) > 0 && !p.brake) acc *= 0.32;
      if (p.v > top) acc = Math.min(acc, -13);
      if (!boosting) acc -= p.drift * 6.8;
      if (p.off) acc = Math.min(acc, p.v > 33 ? -24 : 3);
      // In the gap there is no tyre contact to brake or drift against. Keep
      // takeoff momentum and gently assist exceptionally slow launches.
      if (airborne) acc = Math.max(0, (18 - p.v) * 2);
      p.accel = acc;
      p.v = clamp(p.v + acc * dt, 0, Math.max(top, p.v));
      // Centrifugal pull scales with speed. A controlled slide adds steering authority.
      const handling = E.handling(tune, p, grip, throttle);
      const force = (q * speed ** 2 * 0.98) / grip.grip;
      const control =
        p.steer *
        Math.min(1.34, 0.38 + 0.88 * speed) *
        handling.turn *
        (1 - steering) *
        (1 + 0.43 * p.drift * handling.slip);
      const target = (control - force) * clamp(p.v / 16);
      p.lat = damp(p.lat, target, p.hit > 0 ? 3.9 : mix(8.5, 5, p.drift) * handling.settle, dt);
      p.x += p.lat * dt;
      p.off = Math.abs(p.x) > 0.925;
      if (Math.abs(p.x) > 1.104) {
        const side = Math.sign(p.x);
        p.x = side * 1.099;
        if (!airborne && !p.hit && p.v > 9) {
          const right = side > 0 ? 1 : 0;
          const corner = p.drift > 0.32 ? 6 : p.steer * side > 0.34 ? 4 : 2;
          this.hit(-side * 0.92, 0.67, corner + right, 1.04);
        } else p.lat = -side * 0.32;
      }
      const prev = p.z;
      p.z += p.v * dt * (1 - 0.018 * p.drift);

      this.bestSpeed = Math.max(this.bestSpeed, p.v);
      const pad = track.pads[this.nextPad];
      if (pad && p.z > pad.z) {
        if (pad.wide || Math.abs(p.x - pad.x) < 0.24) {
          p.pad = 0.88;
          p.nitro = clamp(p.nitro + 26, 0, 100);
          this.event('boost');
          this.notify('加速带  +26');
        }
        this.nextPad++;
      }
      if (this.mode) this.record();
      else this.opponents(dt);
      if (p.z >= track.length) {
        this.time -= (dt * (p.z - track.length)) / Math.max(0.001, p.z - prev);
        p.z = track.length;
        this.done = true;
        this.sample();
        this.finishField();
        this.event('finish');
      } else if (++this.sampleTick % 4 === 0) {
        this.sample();
        if (this.frames.length > 88) this.frames.shift();
      }
    }
    record() {
      const p = this.player;
      if (this.time < 1800 && this.time * 10 >= this.rec.length / 2)
        this.rec.push(Math.round(p.z * 10), Math.round(p.x * 1000));
      const d = this.ghostData,
        n = this.time * 10,
        i = Math.floor(n) * 2;
      // Use the prior lap's interpolated arrival time at this distance, not the distance to the ghost.
      if (d && d.length >= 4) {
        let j = this.ghostIndex;
        while (j + 3 < d.length && d[j + 2] <= p.z * 10) j += 2;
        this.ghostIndex = j;
        if (j + 3 < d.length) {
          const f = clamp((p.z * 10 - d[j]) / Math.max(0.01, d[j + 2] - d[j]));
          this.delta = this.time - (j / 2 + f) / 10;
        }
      }
      if (d && i + 3 < d.length) {
        this.ghost = {
          z: mix(d[i], d[i + 2], n % 1) * 0.1,
          x: mix(d[i + 1], d[i + 3], n % 1) * 0.001,
          // Replay samples are 0.1 s apart, in decimetres and thousandths of a lane.
          // The 3D rig needs both velocities to compute its roll, pitch and steering.
          v: d[i + 2] - d[i],
          lat: (d[i + 3] - d[i + 1]) / 100,
          ...this.ghostStyle,
          ghost: true,
        };
      } else this.ghost = null;
    }
    opponents(dt, after = false) {
      const p = this.player;
      let drafting = false,
        pos = 1;
      for (const a of this.ai) {
        const cur = this.track.curve(a.z + 45),
          gap = a.z - p.z;
        a.hit = Math.max(0, a.hit - dt);
        a.stun = Math.max(0, a.stun - dt);
        const [engine, wing, drag, steering, tires] = a.loss;
        // Rain and ice also affect the field, particularly on corner entry.
        const surfacePenalty = this.track.id === 4 ? 0.079 : this.track.id === 2 ? 0.036 : 0;
        const pace =
          ([54, 62.4, 68.7][this.difficulty] - a.i * 1.15) * (1 - surfacePenalty * (0.6 + Math.abs(cur)));
        const limit =
          pace - Math.abs(cur) * (this.difficulty === 2 ? 5 : 8) + Math.sin(a.z * 0.017 + a.i * 7) * 1.8;
        const aim =
          limit * (1 - drag - wing * 0.32 - engine * 0.3 - tires * 0.33 - steering * 0.26) -
          clamp(gap / 120, -1, 1.25) * 1.6;
        a.brake = a.v > aim + 2.5;
        const accel = a.stun ? 0 : (10.2 - a.i * 0.27 + this.difficulty * 0.5) * (1 - engine);
        a.v = clamp(a.v + clamp((aim - a.v) * 1.7, -9, accel) * dt, 0, 78);
        let dest = [-0.59, 0.59, 0, 0.59, -0.59, 0, 0.59][a.i] + 0.13 * Math.sin(0.009 * a.z + a.i) + 0.16 * cur;
        for (const other of this.ai) {
          if (other === a) continue;
          const dz = other.z - a.z,
            dx = other.x - a.x;
          if (dz >= 0 && dz < 19 && Math.abs(dx) < 0.42) {
            dest += a.x > other.x ? 0.4 : -0.4;
            if (dz < 5 && Math.abs(dx) < 0.29) a.v = Math.min(a.v, other.v);
          }
        }
        if (gap < 0 && gap > -12 && Math.abs(a.x - p.x) < 0.47) dest += a.x > p.x ? 0.55 : -0.55;
        a.lat = damp(
          a.lat,
          clamp((clamp(dest, -0.797, 0.797) - a.x) * 1.8 * (1 - steering), -0.58, 0.58),
          a.hit ? 3 : 6 * (1 - tires),
          dt
        );
        a.x = clamp(a.x + a.lat * dt, -0.86, 0.86);
        a.z += a.v * dt;
        if (!a.finish && a.z >= this.track.length)
          a.finish = this.time - (a.z - this.track.length) / Math.max(0.001, a.v);
        if (after) continue;
        const dz = a.z - p.z,
          dx = a.x - p.x;
        if (dz > 0) pos++;
        if (dz > 5 && dz < 27 && Math.abs(dx) < 0.2 && p.v > 18) drafting = true;
        if (Math.abs(dz) < 4.25 && Math.abs(dx) < 0.298 && !this.track.airborne(p.z)) {
          this.collide(a, dx, dz);
        }
        if (!a.passed && dz < -4.5) {
          a.passed = true;
          this.over++;
          p.nitro = Math.min(100, p.nitro + 7);
          this.event('pass');
          this.notify('超车  +7', 0.8);
        }
      }
      if (after) return;
      this.place = pos;
      p.slip = drafting ? p.slip + dt : 0;
      if (p.slip > 0.4) p.nitro = clamp(p.nitro + dt * 9, 0, 100);
    }
  }
  return { Race, tracks, integrity, step, time, clamp, mix, damp, parts, functions, models, modelName };
})();
if (typeof module !== 'undefined') module.exports = Racing;
