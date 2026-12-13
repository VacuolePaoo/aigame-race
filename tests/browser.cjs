// Optional Playwright end-to-end suite. Use the installed Chromium or CHROMIUM_PATH.
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');
const { resolve } = require('node:path');
const { readFileSync } = require('node:fs');
const bundle = require('../scripts/pack.js');
const file = resolve(__dirname, '../dist/Coast-Rush.html');
async function run() {
  assert.ok(readFileSync(file, 'utf8') === bundle(), 'build the game before running this test');
  const b = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH || undefined });
  try {
    const url = pathToFileURL(file).href,
      errors = [];
    const p = await b.newPage({ viewport: { width: 1344, height: 768 } });
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text().slice(0, 165));
    });
    p.on('request', (r) => {
      if (/^https?:/.test(r.url())) errors.push('Network request from offline game');
    });
    p.setDefaultTimeout(15000);
    await p.goto(url);
    const click = (id, val) =>
      p
        .locator(`button[data-do="${id}"]${val == null ? '' : `[data-value="${val}"]`}:visible`)
        .last()
        .click();
    const ev = (f) => p.evaluate(f);
    await click('workshop');
    const checks = await ev(() => {
      const modes = new Set(),
        knobs = new Set(),
        failures = [];
      for (const [i, item] of Engineering.items.entries()) {
        if (Workshop.current().item.group !== item.group)
          document.querySelector(`[data-do=family][data-value="${item.group}"]`).click();
        document.querySelector(`[data-do=part][data-value="${i}"]`).click();
        for (const variant of [0, 1, 2]) {
          document.querySelector(`[data-do=grade][data-value="${variant}"]`).click();
          const ctx = Workshop.current();
          if (
            studio.item?.name !== item.id ||
            !studio.item.visible ||
            !studio.canvas.isConnected ||
            studio.gl.info.render.triangles < 100 ||
            ctx.build.parts[item.id] !== variant ||
            studio.gl.getContext().getError()
          )
            failures.push(item.id + variant);
          modes.add(item.id + variant);
        }
        for (const el of document.querySelectorAll('[data-adjust]')) {
          el.value = el.max;
          el.dispatchEvent(new Event('input', { bubbles: true }));
          const key = el.dataset.adjust;
          knobs.add(key);
          if (Workshop.current().build.values[key] !== Number(el.max)) failures.push(key);
        }
        if (modal.scrollWidth > modal.clientWidth + 1 || $('.fitting').scrollWidth > $('.fitting').clientWidth + 1)
          failures.push(item.id + ' overflow');
        if ($('.labMetrics').textContent.includes('NaN')) failures.push(item.id + ' invalid number');
        document.querySelector('[data-do=partReset]').click();
      }
      return { variants: modes.size, knobs: knobs.size, failures };
    });
    assert.deepEqual(checks, { variants: 57, knobs: 34, failures: [] });
    console.log('UI controls', checks);
    await click('family', 3);
    await click('part', 14);
    await click('grade', 2);
    const canvas = p.locator('.labModel canvas'),
      box = await canvas.boundingBox();
    const start = await ev(() => studio.angle);
    await p.mouse.move(box.x + box.width * 0.41, box.y + box.height * 0.55);
    await p.mouse.down();
    await p.mouse.move(box.x + box.width * 0.65, box.y + box.height * 0.61, { steps: 4 });
    await p.mouse.up();
    assert.ok(Math.abs((await ev(() => studio.angle)) - start) > 0.1);
    for (const knob of ['compression', 'rebound']) await p.locator(`[data-adjust=${knob}]`).press('End');
    await click('inspect', 2);
    await p.waitForSelector('.traces svg');
    await p.waitForFunction(() => document.querySelector('.traces line').hasAttribute('transform'));
    const reading = await p.locator('.traces b').innerText();
    const [stock, upgrade] = reading.match(/\d+/g).map(Number);
    assert(upgrade < stock);
    const a = await ev(() => studio.car.struts[0].scale.y);
    await p.waitForFunction((y) => Math.abs(studio.car.struts[0].scale.y - y) > 0.02, a);
    await click('cutaway');
    assert.ok(await ev(() => studio.xray.restore.size > 0 && studio.car.arms.length === 4));
    await click('inspect', 1);
    assert.ok(await ev(() => !studio.xray));
    console.log('Suspension', reading);
    await click('backup');
    await click('partReset');
    await click('restore');
    const saved = await ev(() => Workshop.current().build);
    assert.equal(saved.parts.damper, 2);
    assert.equal(saved.values.compression, 5.4);
    assert.equal(saved.values.rebound, 6.6);
    await click('stock');
    assert.equal(await ev(() => Workshop.current().build.parts.damper), 0);
    await click('stock');
    assert.deepEqual(await ev(() => Workshop.current().build), saved);
    await click('garage');
    await click('model', 9);
    await click('workshop');
    await click('family', 0);
    assert.equal(await ev(() => Workshop.current().build.parts.damper), 0);
    for (const [n, name] of [
      [0, '驱动电机'],
      [1, '逆变器'],
      [3, '电池组'],
    ]) {
      await click('part', n);
      assert.equal(await ev(() => $('.hardware strong').textContent), name);
      await click('grade', 1);
      assert.ok(await ev(() => studio.gl.info.render.triangles > 100 && studio.gl.getContext().getError() === 0));
    }
    await click('garage');
    await click('model', 0);
    await click('close');
    await click('prev');
    assert.equal(await ev(() => opt.track), 5);
    await click('workshop');
    assert.equal(await ev(() => Workshop.current().build.parts.damper), 0);
    await click('family', 3);
    await click('part', 14);
    await click('grade', 1);
    await p.reload();
    assert.equal(await ev(() => Workshop.current().build.parts.damper), 1);
    await click('next');
    assert.deepEqual(await ev(() => Workshop.current().build), saved);
    await click('start');
    await p.waitForFunction(() => screen === 'running');
    assert.deepEqual(await ev(() => game.tune.build), saved);
    assert.ok(await ev(() => renderer.hero.struts.length === 4 && renderer.hero.fit === game.tune));
    const collision = await ev(() => {
      cancelAnimationFrame(frame);
      game.countdown = 0;
      game.time = 10;
      Object.assign(game.player, { v: 79, z: 128, x: 0.02 });
      game.ai.forEach((a, i) => Object.assign(a, { z: i ? 188 + i * 8 : 132.44, x: i ? 0.62 : 0.034, v: 41 }));
      game.update(Racing.step, { turn: 0, gas: true });
      game.events.forEach((e) => sound.cue(e));
      for (let i = 0; i < 14; i++) game.update(Racing.step, { turn: 0, gas: true });
      renderer.draw(0.083, false);
      hud.update(game, 0, true);
      const fx = renderer.effects;
      const output = [
        game.impacts[0].blast,
        !renderer.competitors[0].parts[1].visible,
        !renderer.hero.parts[0].visible,
        fx.debris.length >= 2,
        fx.burst.group.visible,
        !hud.rival.hidden,
        renderer.gl.getContext().getError() === 0,
      ];
      for (let i = 0; i < 250; i++) game.update(Racing.step, { turn: 0, gas: true });
      renderer.draw(0.075, false);
      output.push(!fx.burst.group.visible);
      return output;
    });
    assert.ok(collision.every(Boolean), JSON.stringify(collision));
    console.log('Dual damage, HUD, WebGL and blast lifecycle passed');
    // Drive the simulation to the stripe; leave the actual replay on the browser clock.
    const driveToLine = () =>
      ev(() => {
        cancelAnimationFrame(frame);
        for (let n = 0; n < 24000 && !game.done; n++) {
          const car = game.player,
            turn = game.track.curve(car.z + 10);
          game.update(Racing.step, {
            gas: true,
            turn: Racing.clamp(turn * 0.86 - car.x * 2, -1, 1),
            boost: Math.abs(turn) < 0.5,
          });
        }
        if (!game.done) throw Error('race did not finish');
        finish();
        window.finishMeter = sound.ctx.createAnalyser();
        sound.finishBus.connect(window.finishMeter);
        return [screen, roll.dataset.shot, renderer.filmLength];
      });
    const hasMusic = () => {
      const samples = new Float32Array(window.finishMeter.fftSize);
      window.finishMeter.getFloatTimeDomainData(samples);
      return samples.some((v) => Math.abs(v) > 0.01);
    };
    assert.deepEqual(await driveToLine(), ['cinema', '0', 3.2]);
    await p.waitForFunction(hasMusic);
    await p.waitForFunction(() => roll.dataset.shot === '1' && filmTime > 1.8);
    assert.ok(await ev(hasMusic));
    await p.waitForFunction(() => screen === 'result');
    assert.deepEqual(await ev(() => [filmTime, panel, $$('.finalHealth').length, !!sound.finishBus]), [
      3.2,
      'result',
      8,
      false,
    ]);
    await click('restart');
    await p.waitForFunction(() => screen === 'running');
    await driveToLine();
    await p.waitForFunction(hasMusic);
    await click('skip');
    await p.waitForTimeout(200);
    assert.equal(await ev(hasMusic), false);
    assert.deepEqual(await ev(() => [screen, panel, !!sound.finishBus]), ['result', 'result', false]);
    console.log('Two-angle replay, live music on both shots, score table and early skip passed');
    await click('home');
    for (const [width, height] of [
      [844, 390],
      [390, 844],
      [1280, 720],
    ]) {
      await p.setViewportSize({ width, height });
      await p.waitForTimeout(170);
      await click('garage');
      await click('workshop');
      await click('family', 1);
      await click('part', 6);
      const layout = await ev(() => [
        modal.clientWidth - modal.scrollWidth,
        $('.fitting').clientWidth - $('.fitting').scrollWidth,
        studio.canvas.clientWidth,
        studio.canvas.clientHeight,
      ]);
      assert.ok(layout[0] >= -1 && layout[1] >= -1 && layout[2] > 130 && layout[3] > 70, `${width}: ${layout}`);
      await p.locator('[data-adjust=g5]').press('End');
      await click('partReset');
      await click('garage');
      await click('close');
    }
    assert.deepEqual(errors, []);
    console.log('Offline workshop, car separation, save/load and mobile layouts passed');
  } finally {
    await b.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
