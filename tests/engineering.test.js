const { test } = require('node:test');
const assert = require('node:assert/strict');
const E = require('../js/engineering.js');
const { Race, step, tracks, integrity } = require('../js/racing.js');
const input = { turn: 0, gas: true, brake: false, boost: false, drift: false };
function start(options = {}) {
  const race = new Race(options);
  race.countdown = 0;
  return race;
}
function ticks(r, n, controls = {}) {
  const keys = { ...input, ...controls };
  for (let i = 0; i < n; i++) r.update(step, keys);
}
function impact(playerSpeed, otherSpeed, offset, dx) {
  const r = start();
  r.time = 9;
  const a = r.ai[0];
  for (const c of r.ai) Object.assign(c, { z: 280 + c.i * 30, x: -0.5, v: 54 });
  Object.assign(r.player, { z: 100, x: 0, v: playerSpeed });
  Object.assign(a, { z: 100 + offset, x: dx, v: otherSpeed });
  ticks(r, 1);
  return { r, a, event: r.impacts[0] };
}
test('hard rear-end contact damages both cars, shears the correct parts and triggers one burst', () => {
  const { r, a, event } = impact(75, 38, 4.43, 0.02);
  assert.equal(event.blast, true);
  assert.equal(event.part, 0);
  assert.equal(event.other.i, 0);
  assert.equal(event.other.part, 1);
  assert.equal(r.player.damage[0], 1);
  assert.equal(a.damage[1], 1);
  assert.ok(event.other.lost.includes(1) && a.missing & 2);
  assert.ok(a.stun > 0 && a.loss[1] > 0 && r.loss[0] > 0);
  assert.ok(integrity(a) < 100 && r.ai.slice(1).every((c) => integrity(c) === 100));
  assert.equal(r.events.filter((x) => x === 'blast').length, 1);
  const after = a.damage.slice();
  ticks(r, 12);
  assert.deepEqual(a.damage, after);
  assert.equal(r.events.filter((x) => x === 'blast').length, 1);
  const damaged = start(),
    fresh = start();
  Object.assign(damaged.ai[0], { loss: a.loss, damage: a.damage });
  ticks(damaged, 900, { gas: false });
  ticks(fresh, 900, { gas: false });
  assert.ok(damaged.ai[0].v < fresh.ai[0].v - 2);
});
test('bumper, side and corner damage mirror the point of contact, not the faster car', () => {
  for (const [p, v, z, x, left, right] of [
    [30, 48, -4, 0.01, 1, 0],
    [56, 53, 0, -0.21, 2, 3],
    [56, 53, 1.8, 0.21, 5, 6],
    [56, 53, -2, -0.23, 6, 5],
  ]) {
    const { a, event } = impact(p, v, z, x);
    assert.equal(event.part, left);
    assert.equal(event.other.part, right);
    assert.ok(a.damage[right] > 0);
    assert.ok(!event.blast);
  }
  assert.ok(!impact(84, 82, 4, 0.02).event.blast, 'fast drafting is not high closing speed');
  assert.equal(impact(56, 55, 6, 0.01).event, undefined);
});
test('damaged rivals keep their own condition in replay samples and the finish table', () => {
  const { r, a } = impact(80, 44, 4.43, 0);
  const expected = integrity(a);
  r.player.z = r.track.length - 0.1;
  r.player.v = 45;
  for (const c of r.ai) c.z = r.player.z - 18 - c.i * 12;
  ticks(r, 1);
  assert.ok(r.done);
  assert.equal(r.standings.find((v) => v.name === a.name).condition, expected);
  assert.equal(r.replay(0)[1].missing, a.missing);
  assert.ok(r.standings.every((v) => Number.isFinite(v.time)));
  assert.ok(start().ai.every((c) => integrity(c) === 100 && !c.missing));
});
test('old options migrate once; setup is bounded, isolated per car, and frozen at race start', () => {
  const options = { model: 4, toyModel: 3, tune: 1 };
  E.migrate(options);
  assert.equal(options.tune, undefined);
  assert.equal(E.selected(options, false).parts.gear, 2);
  options.builds['road-4'].parts.gear = 1;
  E.migrate(options);
  assert.equal(E.selected(options, true).parts.gear, 2);
  assert.equal(E.selected(options, false).parts.gear, 1);
  const r = start(options);
  options.builds['road-4'].parts.gear = 0;
  assert.equal(r.tune.build.parts.gear, 1);
  assert.equal(E.selected({ ...options, model: 1 }, false).parts.gear, 0);
  const broken = E.normalize({ parts: { engine: 17 }, values: { flow: 0, g0: Infinity, angle: 512 } });
  assert.equal(broken.parts.engine, 0);
  assert.equal(broken.values.g0, 3.5);
  assert.equal(broken.values.flow, 65);
  assert.equal(broken.values.angle, 24);
});
test('tyres have surface tradeoffs and brake pressure/axle balance change stopping distance', () => {
  function mu(tire, track) {
    return E.surface(E.setup({ parts: { tire } }), tracks[track], 40).grip;
  }
  assert.ok(mu(1, 0) > mu(2, 0));
  for (const i of [2, 4]) assert.ok(mu(1, i) < mu(2, i));
  function stop(brake, bias, brakeForce) {
    const r = start({ mode: 1, build: { parts: { brake }, values: { bias, brakeForce } } });
    r.player.v = 100 / 3.6;
    ticks(r, 400, { brake: true, gas: false });
    assert.equal(r.player.v, 0);
    return r.player.z;
  }
  assert.ok(stop(2, 60, 100) < stop(0, 60, 100));
  assert.ok(stop(0, 60, 100) < stop(0, 75, 100));
  assert.ok(stop(0, 60, 100) < stop(0, 60, 70));
});
function roughTest(track, leg, t, v) {
  const s = E.suspension();
  let n = 0,
    body = 0,
    contact = 0,
    maxTravel = 0;
  for (let z = leg.start - 8; z < leg.end + 16; z += v * step) {
    E.rideStep(s, t, track, { v, z, steer: 0 }, step);
    n++;
    body += s.body ** 2;
    contact += s.contact;
    maxTravel = Math.max(maxTravel, ...s.corners.map((c) => Math.abs(c.compression)));
  }
  return { rms: Math.sqrt(body / n), contact: contact / n, maxTravel };
}
test('on every rough section at 90, 180 and 252 km/h, stronger dampers reduce body RMS and tyre unloading', () => {
  const stock = E.setup(),
    race = E.setup({ parts: { damper: 2 } }),
    max = E.setup({ parts: { damper: 2 }, values: { compression: 5.4, rebound: 6.6 } });
  let runs = 0;
  for (const track of tracks)
    for (const leg of track.legs.filter((l) => l.kind === 'rough'))
      for (const v of [25, 50, 70]) {
        const [a, b, c] = [stock, race, max].map((t) => roughTest(track, leg, t, v));
        assert.ok(a.rms > b.rms && b.rms > c.rms, `${track.name} at ${v}`);
        assert.ok(a.contact < b.contact && b.contact < c.contact);
        assert.ok(a.maxTravel > 0.03 && c.maxTravel <= max.travel + 1e-6);
        runs++;
      }
  assert.equal(runs, 18);
});
test('gear changes, aero load, heat soak, boost burn and chassis protection behave as advertised', () => {
  const tune = (parts, values) => E.setup({ parts, values });
  const stock = E.setup(),
    long = tune({ gear: 2 }),
    short = tune({ gear: 1 });
  assert.ok(short.max < stock.max && stock.max < long.max);
  const gt = tune({ front: 2, wing: 2 }, { angle: 21, lip: 105 });
  assert.ok(gt.dragArea > stock.dragArea);
  assert.ok(E.surface(gt, tracks[0], 70).grip > E.surface(stock, tracks[0], 70).grip);
  const heat = (cooling) => {
    const p = { ...E.driveState(), v: 63 },
      t = tune({ boost: 2, cooling }, { pressure: 1.5 });
    for (let j = 0; j < 3600; j++) E.driveStep(p, t, step, true, false, 1, [0, 0]);
    return p.heat;
  };
  assert.ok(heat(0) > 0.86 && heat(0) > heat(2));
  const pull = (nitro) => {
    const r = start({ mode: 1, build: { parts: { nitro } } });
    r.player.v = 30;
    ticks(r, 90, { boost: true });
    return r.player;
  };
  assert.ok(pull(2).nitro < pull(1).nitro && pull(2).v > pull(1).v);
  const hit = (frame) => {
    const r = start({ build: { parts: { frame } } });
    r.player.v = 50;
    r.hit(1, 0.7, 0);
    return r.damage[0];
  };
  assert.ok(hit(2) < hit(0) && hit(0) < hit(1));
});
// Only dynamic outputs are observed below; a slider changing a config field,
// a label, or a cosmetic rating alone cannot satisfy these checks.
function fingerprint(build) {
  const r = start({ mode: 1, build }),
    p = r.player,
    out = [];
  for (let n = 0; n < 1350; n++) {
    r.update(step, input);
    if (n % 15 === 0) out.push(p.z, p.v, p.rpm, p.gear, p.heat);
  }
  p.z = 2318;
  p.v = 51;
  p.x = 0;
  r.nextPad = 6;
  for (let n = 0; n < 155; n++) {
    r.update(step, {
      ...input,
      turn: n < 80 ? 0.81 : -0.2,
      gas: n < 80,
      brake: n >= 92,
      drift: n < 35,
      boost: n < 19,
    });
    if (n % 9 === 0) out.push(p.x, p.v, p.nitro, p.grip, p.ride.body, p.ride.roll, p.ride.pitch, p.ride.contact);
  }
  assert.ok(out.every(Number.isFinite));
  return out;
}
test('each hardware choice and every adjustment changes measured race dynamics', () => {
  const stock = fingerprint({});
  const differs = (a, b) => a.some((v, i) => Math.abs(v - b[i]) > 1e-7);
  for (const item of E.items) {
    const mid = fingerprint({ parts: { [item.id]: 1 } }),
      high = fingerprint({ parts: { [item.id]: 2 } });
    assert.ok(differs(stock, mid) && differs(stock, high) && differs(mid, high), item.name);
  }
  for (const [key, , lo, hi] of E.knobs) {
    const a = fingerprint({ values: { [key]: lo } }),
      b = fingerprint({ values: { [key]: hi } });
    assert.ok(differs(a, b), key);
  }
});
test('extreme setups retain strictly ordered gears and finite metrics for every road and toy chassis', () => {
  for (let model = 0; model < 10; model++)
    for (const toy of [true, false])
      for (const level of [0, 1, 2]) {
        const parts = Object.fromEntries(E.items.map((i) => [i.id, level]));
        const values = Object.fromEntries(E.knobs.map(([id, , lo, hi], i) => [id, (i + level) % 2 ? lo : hi]));
        const t = E.setup({ parts, values }, model, toy);
        const dyno = E.bench(t, tracks[toy ? 5 : 0]);
        assert.ok(t.rpmPerSpeed.every((r, i) => i === 0 || r < t.rpmPerSpeed[i - 1]));
        assert.ok(Object.values(dyno).every(Number.isFinite));
      }
});
