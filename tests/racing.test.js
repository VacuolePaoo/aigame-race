const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Race, step, tracks, time } = require('../js/racing.js');
const idle = { turn: 0, brake: false, gas: false, drift: false, boost: false };

function run(r, seconds, inputs = {}) {
  const controls = { ...idle, ...inputs };
  for (let n = 0; n < Math.round(seconds / step); n++) r.update(step, controls);
}
function start(options) {
  const r = new Race(options);
  run(r, 3.02);
  return r;
}
// Drive actual full races using only steering, throttle, drift and nitro. No teleporting.
function drive(options, steer = true) {
  const r = start(options),
    p = r.player;
  let turn = 0;
  for (let n = 0; n < 180 / step && !r.done; n++) {
    const q = r.track.curve(p.z + 10);
    if (steer && n % 18 === 0)
      turn = Math.abs(p.x) > 0.13 ? -Math.sign(p.x) : Math.abs(q) > 0.59 ? Math.sign(q) : 0;
    r.update(step, {
      ...idle,
      gas: true,
      turn,
      drift: steer && Math.abs(q) > 0.55 && turn !== 0,
      boost: steer && Math.abs(q) < 0.5,
    });
    assert(Math.abs(p.x) <= 1.105);
    assert(p.nitro >= 0 && p.nitro <= 100);
    assert(r.place >= 1 && r.place <= r.ai.length + 1);
  }
  assert(r.done);
  assert.equal(p.z, r.track.length);
  assert.equal(r.events.filter((e) => e === 'finish').length, 1);
  const t = r.time;
  run(r, 2, { gas: true });
  assert.equal(t, r.time);
  return r;
}
test('traffic and race clock stay frozen until GO', () => {
  const r = new Race();
  const before = r.ai.map((c) => c.z);
  run(r, 2.9, { gas: true, boost: true });
  assert.equal(r.player.z, 0);
  assert.equal(r.time, 0);
  assert.deepEqual(
    before,
    r.ai.map((c) => c.z)
  );
  run(r, 1, { gas: true });
  assert(r.player.v > 0 && r.time < 1);
  assert.deepEqual(r.events, ['tick', 'tick', 'tick', 'go']);
});
test('braking stops a car without reversing it', () => {
  const r = start({ mode: 1 });
  run(r, 2, { gas: true });
  assert(r.player.v > 20);
  run(r, 2, { gas: true, brake: true });
  assert.equal(r.player.v, 0);
});
test('drift and boost consume and refill a bounded tank', () => {
  const r = start({ mode: 1 });
  run(r, 2.6, { gas: true });
  const before = r.player.nitro;
  // The first pickup is on the right. Drift left to isolate the tank drain.
  run(r, 0.5, { gas: true, drift: true, turn: -1 });
  assert(r.player.drifting);
  assert(r.player.nitro > before);
  run(r, 0.9, { gas: true, boost: true });
  assert(r.player.boost);
  assert(r.player.nitro < before);
  run(r, 2.5, { boost: true });
  assert(!r.player.boost);
  assert.equal(r.player.nitro, 0);
});
test('a boost strip activates once, but only on the matching lane', () => {
  for (const hit of [false, true]) {
    const r = start({ mode: 1 }),
      p = r.player,
      pad = r.track.pads[0];
    p.v = 45;
    p.z = pad.z - 2;
    p.x = hit ? pad.x : 0;
    run(r, 0.3, { gas: true });
    assert.equal(p.pad > 0, hit);
    assert.equal(r.events.filter((x) => x === 'boost').length, +hit);
  }
});
test('a wall impact costs speed and can be recovered from', () => {
  const r = start({ mode: 1 }),
    p = r.player;
  p.v = 62;
  p.x = 1.09;
  p.lat = 1;
  run(r, 0.04, { gas: true, turn: 1 });
  assert(p.v < 46);
  assert(r.events.includes('hit'));
  run(r, 0.8, { gas: true, turn: -1 });
  assert(!p.off);
});
for (const t of tracks) {
  test(`${t.name}: finish, overtake and beat the unsteered run`, () => {
    const driver = drive({ track: t.id });
    const straight = drive({ track: t.id }, false);
    assert.equal(driver.ai.length, 7);
    assert.equal(driver.place, 1);
    assert.equal(driver.over, 7);
    assert(driver.time < straight.time);
    assert(driver.driftTime > 0);
  });
}
test('time trials are reproducible and the ghost is non-colliding', () => {
  const first = drive({ mode: 1, track: 1 });
  const replay = drive({ mode: 1, track: 1, ghost: first.rec });
  assert.equal(replay.ai.length, 0);
  assert.equal(first.time, replay.time);
  assert.deepEqual(first.rec, replay.rec);
  const slower = start({ mode: 1, track: 1, ghost: first.rec });
  run(slower, 4);
  assert(slower.ghost.z > slower.player.z);
  assert(slower.delta > 3.8);
});
test('time formatting rounds across minute boundaries', () => {
  assert.equal(time(59.9999), '01:00.000');
  assert.equal(time(4.2), '00:04.200');
  assert.equal(time(undefined), '--:--.---');
});

test('garage models, competitors and ghosts use the right model pool and valid paints', () => {
  const { models, modelName } = require('../js/racing.js');
  assert.ok(models.length >= 10);
  for (const toy of [false, true]) {
    const names = new Set(models.map((_, i) => modelName(i, toy)));
    assert.equal(names.size, models.length);
    for (let i = 0; i < models.length; i++) {
      const options = toy ? { track: 5, toyModel: i } : { track: 0, model: i };
      const r = new Race(options);
      assert.equal(r.vehicleName, modelName(i, toy));
      const field = [r, ...r.ai, r.ghostStyle];
      assert.equal(new Set(field.map((c) => c.model)).size, 9);
      assert.ok(field.every((c) => Number.isInteger(c.paint) && c.paint >= 0 && c.paint < 6));
    }
  }
});

test('ghost samples supply finite speed and lateral velocity to the 3D rig', () => {
  const r = start({ mode: 1, ghost: [0, 0, 54, 20, 108, 40] });
  assert.ok(r.ghost);
  assert.equal(r.ghost.v, 54);
  assert.equal(r.ghost.lat, 0.2);
  run(r, 0.25);
  assert.equal(r.ghost, null);
});

test('all damage zones degrade the right performance channel; parts only detach once', () => {
  const { parts, functions } = require('../js/racing.js');
  for (let k = 0; k < 8; k++) {
    const r = start({ mode: 1 });
    r.player.v = 63;
    r.hit(k % 2 ? -0.8 : 0.8, 0.74, k);
    assert.ok(r.impacts[0].lost.includes(k));
    assert.ok(r.loss[[0, 1, 2, 2, 3, 3, 4, 4][k]] > 0);
    assert.ok(r.damageMessage.includes(parts[k]) && r.damageMessage.includes(functions[k]));
    assert.ok(r.damageUntil > r.time);
    r.hit(k % 2 ? -0.8 : 0.8, 0.74, k);
    assert.ok(!r.impacts[1].lost.includes(k));
    assert.ok(r.damage.every((d) => d >= 0 && d <= 1));
    assert.deepEqual(new Race().damage, Array(8).fill(0));
  }
});

test('actual engine damage reduces acceleration on an otherwise identical car', () => {
  const good = start({ mode: 1 }),
    bad = start({ mode: 1 });
  bad.player.v = 52;
  bad.hit(0, 1, 0);
  bad.player.v = 0;
  run(good, 2, { gas: true });
  run(bad, 2, { gas: true });
  assert.ok(good.player.v > bad.player.v + 1);
});

test('pace notes run in order, keep stunt instructions and end at the line', () => {
  for (const track of tracks) {
    let last = -1;
    for (let d = 0; d <= track.length; d += 4) {
      const note = track.noteAt(d);
      assert.ok(note.label && note.start >= last);
      last = note.start;
    }
    for (const leg of track.legs.filter((l) => l.kind)) {
      assert.equal(track.noteAt(leg.start).icon, leg.kind);
      if (leg.len > 300) assert.equal(track.noteAt(leg.start + leg.len * 0.5).icon, leg.kind);
    }
    assert.equal(track.noteAt(track.length).icon, 'finish');
  }
});

test('the replay crosses the measured finish, including the field before and after the driver', () => {
  for (const options of [
    { track: 0, difficulty: 0 },
    { track: 3, difficulty: 2 },
    { track: 5, mode: 1 },
  ]) {
    const r = drive(options),
      order = r.standings;
    assert.equal(order.length, options.mode ? 1 : 8);
    assert.equal(order[r.place - 1].time, r.time);
    assert.ok(order[r.place - 1].you);
    assert.ok(order.every((c, i) => Number.isFinite(c.time) && (!i || c.time >= order[i - 1].time)));
    assert.ok(r.replay(-0.15)[0].z < r.track.length);
    assert.equal(r.replay(0)[0].z, r.track.length);
    assert.ok(r.replay(0.15)[0].z > r.track.length);
    assert.equal(r.replay(0).length, order.length);
  }
});
test('braking mid-jump cannot suspend the car in the gap or farm drift energy', () => {
  for (const track of tracks)
    for (const leg of track.legs.filter((l) => l.kind === 'jump')) {
      const r = start({ mode: 1, track: track.id }),
        p = r.player;
      p.z = (leg.start + leg.end) / 2;
      p.v = 28;
      assert.ok(track.airborne(p.z));
      run(r, 0.37, { brake: true, turn: 1, drift: true });
      assert.equal(p.v, 28);
      assert.equal(r.driftTime, 0);
      run(r, 3, { brake: true });
      assert.ok(!track.airborne(p.z) && p.z > leg.start + leg.len / 2);
      assert.equal(p.v, 0);
    }
});
