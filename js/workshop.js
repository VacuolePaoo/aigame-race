// Garage & parts desk. The running race gets its own immutable copy of a build.
const Workshop = (() => {
  const E = Engineering,
    stock = E.normalize(),
    num = (n) => String(n).padStart(2, '0');
  const state = { index: 0, view: 0, raf: 0, undo: null, xray: false };
  const factoryBench = new Map();
  const metrics = [
    ['power', '峰值功率', 'kW', 0, 1],
    ['mass', '整备质量', 'kg', 0, -1],
    ['speed', '直线末速', 'km/h', 1, 1],
    ['sprint', '0–100', 's', 2, -1],
    ['distance', '100–0', 'm', 1, -1],
    ['grip', '横向抓地', 'g', 2, 1],
  ];
  function current() {
    const track = Racing.tracks[opt.track],
      toy = !!track.toy,
      model = toy ? opt.toyModel : opt.model;
    const key = E.key(model, toy),
      build = E.selected(opt, toy),
      list = E.catalog(model);
    const fit = E.setup(build, model, toy);
    return {
      track,
      toy,
      model,
      key,
      build,
      list,
      fit,
      item: list[state.index],
      name: Racing.modelName(model, toy),
    };
  }
  const changed = (build, it) => build.parts[it.id] || it.knobs.some(([k]) => build.values[k] !== stock.values[k]);
  function report(ctx) {
    const { fit, track, model, toy } = ctx;
    const benchKey = `${ctx.key}/${track.id}`;
    if (!factoryBench.has(benchKey)) factoryBench.set(benchKey, E.bench(E.setup(null, model, toy), track));
    const base = factoryBench.get(benchKey),
      next = E.bench(fit, track);
    return metrics
      .map(([k, label, unit, digits, better]) => {
        const diff = +(next[k].toFixed(digits) - base[k].toFixed(digits)).toFixed(digits);
        return `<div class="reading"><span>${label}</span><b>${next[k].toFixed(digits)} <small>${unit}</small></b><em class="${diff === 0 ? '' : diff * better > 0 ? 'positive' : 'negative'}">${diff ? `${diff > 0 ? '+' : ''}${diff.toFixed(digits)}` : '—'}</em></div>`;
      })
      .join('');
  }
  function vehicle() {
    const ctx = current(),
      { toy, model, build, list, name, track } = ctx;
    const count = list.filter((it) => changed(build, it)).length;
    return `<header><div><small><i class="slashes"></i> DRIVER GARAGE</small><h2 id="panelTitle">我的车库</h2></div>
     <span class="sectionMeta">${toy ? '特技系列' : '公路系列'}　 /　${num(model + 1)} · 10</span>
     <button class="round" data-do="close" aria-label="关闭车库">${icon('close')}</button></header>
     <div class="fleet">
       <div class="showFloor"><div class="bayTitle"><small>${Racing.models[model][toy ? 3 : 1]}　/　${['RWD', 'AWD', 'FWD'][build.parts.drive]}</small><strong>${name}</strong></div><div class="model"></div><span class="rotateHint">${icon('rotate')} 拖动旋转</span></div>
       <aside class="specSheet"><div class="bayLabel">${track.name}<small>对比原厂</small></div><div class="readings">${report(ctx)}</div>
       <div class="bayLabel">车身涂装<small>${PAINTS[opt.paint][6]}</small></div>
       <div class="paints">${PAINTS.map((p, i) => `<button title="${p[6]}" aria-label="${p[6]}" data-do="paint" data-value="${i}" style="--paint:${p[2]};--shine:${p[1]}" aria-pressed="${i === opt.paint}">${i === opt.paint ? icon('check') : ''}</button>`).join('')}</div>
       <button class="pitOpen" data-do="workshop">${icon('wrench')} 性能改装 <small>${count ? count + ' 项已改' : list.length + ' 种部件'}</small>${icon('next')}</button></aside>
     </div>
     <div class="lineup">${Racing.models.map((m, i) => `<button data-do="${toy ? 'toyModel' : 'model'}" data-value="${i}" aria-pressed="${i === model}"><i>${num(i + 1)}</i><b>${Racing.modelName(i, toy)}</b><span>${m[toy ? 3 : 1]}</span></button>`).join('')}</div>
     <footer><span class="record">${icon('check')} ${name} · 配置自动保存</span><button data-do="close" class="hot">完成选车 ${icon('next')}</button></footer>`;
  }
  function slider([k, label, min, max, step, def, unit], build) {
    const value = build.values[k];
    return `<label class="adjust"><span>${label}</span><output>${format(value, step, unit)}</output><input aria-label="${label}" type="range" data-adjust="${k}" value="${value}" min="${min}" max="${max}" step="${step}" style="--fill:${(100 * (value - min)) / (max - min)}%"/></label>`;
  }
  function format(v, step, unit) {
    return v.toFixed(step < 0.1 ? 2 : step < 1 ? 1 : 0) + ' ' + unit;
  }
  function info({ fit: t, item, build: { values: v, parts: p } }) {
    const rpm = t.rpmPerSpeed.map((f) => Math.round((t.redline / f) * 3.6));
    const specs = {
      engine: `峰值 ${Math.round(t.peak)} kW　/　${t.redline} rpm`,
      boost: `响应时间 ${[0.14, 0.24, 0.38][p.boost]} s　/　${Math.round(t.peak)} kW`,
      cooling: `散热效率 ×${t.cooling.toFixed(2)}　/　风阻面积 ${t.dragArea.toFixed(2)} m²`,
      exhaust: `功率增益 ${[0, 3.2, 6.7][p.exhaust]}%`,
      nitro: `满瓶持续 ${(100 / t.burn).toFixed(2)} s　/　推力 ×${t.boost.toFixed(2)}`,
      clutch: `换挡耗时 ${Math.round(t.shift * 1000)} ms`,
      gear: `各挡红线车速 km/h　${rpm.join(' · ')}`,
      drive: `传动效率 ${[92.7, 87.4, 94.6][p.drive]}%`,
      diff: `加速 / 滑行锁止 ${(t.lock * 100).toFixed(1)}% / ${(t.coast * 100).toFixed(1)}%`,
      rack: `转向增益 ×${t.rack.toFixed(2)}　/　总前束偏移 ${t.scrub.toFixed(2)}°`,
      tire: `前后胎压 ${v.psiF} / ${v.psiR} psi`,
      rim: `单轮质量 ${t.wheelMass} kg`,
      brake: `制动上限 ${t.brake.toFixed(1)} m/s²`,
      spring: `可用行程 ${Math.round(t.travel * 1000)} mm　/　车高偏移 ${Math.round(t.ride * 1000)} mm`,
      damper: `有效压缩 / 回弹 ${(t.compression / 1000).toFixed(2)} / ${(t.rebound / 1000).toFixed(2)} kN·s/m`,
      bar: `前 / 后桥 ${t.barF.toFixed(1)} / ${t.barR.toFixed(1)} N/mm`,
      front: `200 km/h 前轴下压力 ${Math.round(0.6125 * (200 / 3.6) ** 2 * t.frontArea)} N`,
      wing: `200 km/h 后轴下压力 ${Math.round(0.6125 * (200 / 3.6) ** 2 * t.rearArea)} N`,
      frame: `碰撞损伤 ×${t.resistance.toFixed(2)}`,
    };
    return specs[item.id];
  }
  function desk() {
    const ctx = current(),
      { track, build, name, list, item } = ctx,
      level = build.parts[item.id];
    const slot = opt.backups?.[ctx.key];
    return `<header><div><small><i class="slashes"></i> PERFORMANCE LAB</small><h2 id="panelTitle">性能改装</h2></div>
      <span class="sectionMeta">${name}　 /　 ${track.name}</span><button class="round" data-do="close" aria-label="返回">${icon('back')}</button></header>
     <nav class="families">${E.groups.map((name, i) => `<button data-do="family" data-value="${i}" aria-pressed="${i === item.group}">${icon(['engine', 'gearbox', 'wheel', 'spring', 'body'][i])}${name}</button>`).join('')}</nav>
     <div class="lab">
       <nav class="partsList">${list.map((it, i) => (it.group !== item.group ? '' : `<button data-do="part" data-value="${i}" aria-pressed="${i === state.index}"><i>${num(i + 1)}</i><span>${it.name}<small>${it.choices[build.parts[it.id]]}</small></span><b data-changed="${!!changed(build, it)}"></b></button>`)).join('')}</nav>
       <section class="showFloor hardware" data-view="${state.view}">
         <div class="bayTitle"><small>${item.en}　/　${num(state.index + 1)}</small><strong>${item.name}</strong></div>
         <div class="labModel"></div><div class="traces" ${state.view === 2 ? '' : 'hidden'}></div>
         <div class="inspectModes">${['零件', '整车', '悬挂测试'].map((s, i) => `<button data-do="inspect" data-value="${i}" aria-pressed="${state.view === i}">${s}</button>`).join('')}</div>
         ${state.view === 2 ? `<button class="cutaway" data-do="cutaway" aria-pressed="${state.xray}">${icon('spring')} 悬挂透视</button>` : ''}
         <span class="rotateHint">${icon('rotate')} ${state.view === 0 ? '拖动旋转 · 滚轮缩放' : '拖动旋转'}</span>
       </section>
       <section class="fitting">
       <div class="bayLabel">选择规格 <button data-do="partReset">${icon('reset')} 本件复原</button></div>
       <div class="gradeList">${item.choices.map((name, i) => `<button data-do="grade" data-value="${i}" aria-pressed="${level === i}"><span>${name}</span><small>${item.weight[i] > 0 ? '+' : ''}${item.weight[i]} kg</small>${level === i ? icon('check') : ''}</button>`).join('')}</div>
       <p class="partTip">${item.description}</p><b class="effectDetail">${info(ctx)}</b>
       <div class="fineTune ${item.knobs.length > 3 ? 'wideTune' : ''}">${item.knobs.map((k) => slider(k, build)).join('')}</div></section>
     </div>
     <div class="labMetrics"><div class="metricLegend">模拟对比 <small>相对原厂 · 无氮气</small></div><div class="readings">${report(ctx)}</div></div>
     <footer><div class="saveTools"><button data-do="backup">${icon('save')} 备份配置</button><button data-do="restore" ${slot ? '' : 'disabled'}>载入备份</button><button data-do="stock">${state.undo?.key === ctx.key ? '撤销复原' : '恢复原厂'}</button></div>
      <span class="saveFlag" role="status">${icon('check')} 已装车</span><button class="hot" data-do="garage">完成改装 ${icon('next')}</button></footer>`;
  }
  function stop() {
    cancelAnimationFrame(state.raf);
    state.raf = 0;
  }
  function mount() {
    stop();
    const ctx = current(),
      { model, fit, build, item, toy } = ctx;
    studio ??= new Showroom();
    const el = $('.labModel');
    if (state.view === 0) studio.inspect(el, item.id, build.parts[item.id], model === 9);
    else {
      studio.mount(el, model, opt.paint, toy, false, fit);
      if (state.view === 2) testRide(ctx);
    }
  }
  // A full traversal of the very same bumpy headland used on course 01.
  function testRide(ctx) {
    studio.cutaway(state.xray);
    const track = Racing.tracks[0],
      leg = track.legs.find((l) => l.kind === 'rough'),
      t = ctx.fit;
    const base = E.setup(null, ctx.model, ctx.toy),
      dt = 1 / 120,
      v = 50,
      start = leg.start - 8;
    const susp = [E.suspension(), E.suspension()],
      samples = [];
    let sum = [0, 0];
    for (let z = start; z < leg.end + 16; z += dt * v) {
      const poses = [base, t].map((fit, i) => {
        const s = E.rideStep(susp[i], fit, track, { z, v, steer: 0 }, dt);
        sum[i] += s.body ** 2;
        return {
          body: s.body,
          roll: s.roll,
          angle: s.pitch + (track.bump(z + 1) - track.bump(z - 1)) * 0.5,
          wheels: s.corners.map((c) => c.wheel),
        };
      });
      samples.push({ z, poses });
    }
    const rms = (i) => Math.round(1000 * Math.sqrt(sum[i] / samples.length));
    const line = (i) =>
      samples
        .map(
          ({ poses }, j) =>
            `${j ? 'L' : 'M'}${((400 * j) / samples.length).toFixed(1)},${(25 - poses[i].body * 95).toFixed(1)}`
        )
        .join('');
    $('.traces').innerHTML =
      `<span>海湾颠簸段 · 180 km/h · 车身起伏 RMS</span><b>原厂 ${rms(0)} mm　<em>当前 ${rms(1)} mm</em></b><svg viewBox="0 0 400 50" preserveAspectRatio="none"><path d="${line(0)}"/><path d="${line(1)}"/><line x1="0" y1="0" x2="0" y2="50"/></svg>`;
    const cursor = $('.traces line');
    studio.angle = state.xray ? 0.91 : 1.27;
    const run = (now) => {
      if (panel !== 'workshop' || !elVisible()) return;
      const j = Math.floor((now / 1000) * 120) % samples.length,
        { z, poses } = samples[j];
      cursor.setAttribute('transform', `translate(${(400 * j) / samples.length} 0)`);
      studio.testPose(poses[1], z);
      studio.render();
      state.raf = requestAnimationFrame(run);
    };
    const elVisible = () => studio.canvas.isConnected;
    state.raf = requestAnimationFrame(run);
  }
  function commit(ctx) {
    state.undo = null;
    const reset = modal.querySelector('[data-do="stock"]');
    if (reset) reset.textContent = '恢复原厂';
    opt.builds[ctx.key] = E.normalize(ctx.build);
    save();
  }
  function adjust(el) {
    const ctx = current(),
      key = el.dataset.adjust,
      k = ctx.item.knobs.find((n) => n[0] === key);
    if (!k) return;
    ctx.build.values[key] = Number(el.value);
    commit(ctx);
    el.style.setProperty('--fill', (100 * (Number(el.value) - k[2])) / (k[3] - k[2]) + '%');
    el.previousElementSibling.textContent = format(Number(el.value), k[4], k[6]);
    const next = current();
    $('.saveFlag').textContent = '已装车';
    $('.effectDetail').textContent = info(next);
    $('.labMetrics .readings').innerHTML = report(next);
    $('.partsList [aria-pressed=true] b').dataset.changed = !!changed(next.build, next.item);
    if (state.view !== 0) {
      cancelAnimationFrame(state.raf);
      state.raf = requestAnimationFrame(() => {
        if (panel === 'workshop') mount();
      });
    }
  }
  function act(action, v) {
    const ctx = current(),
      { item, build, key } = ctx;
    let message = '';
    switch (action) {
      case 'family':
        state.index = ctx.list.findIndex((n) => n.group === v);
        state.view = 0;
        break;
      case 'part':
        state.index = v;
        state.view = 0;
        break;
      case 'inspect':
        state.view = v;
        break;
      case 'cutaway':
        state.xray = !state.xray;
        studio.cutaway(state.xray);
        studio.angle = state.xray ? 0.91 : 1.27;
        $('.cutaway').setAttribute('aria-pressed', state.xray);
        return true;
      case 'grade':
        build.parts[item.id] = v;
        commit(ctx);
        break;
      case 'partReset':
        build.parts[item.id] = 0;
        for (const [k] of item.knobs) build.values[k] = stock.values[k];
        commit(ctx);
        message = '本件已复原';
        break;
      case 'stock': {
        if (state.undo?.key === key) {
          opt.builds[key] = state.undo.build;
          state.undo = null;
          message = '已撤销复原';
        } else {
          state.undo = { key, build };
          opt.builds[key] = E.normalize();
          message = '已恢复原厂';
        }
        save();
        break;
      }
      case 'backup':
        opt.backups ??= {};
        opt.backups[key] = build;
        save();
        message = '已备份';
        break;
      case 'restore':
        if (opt.backups?.[key]) {
          state.undo = null;
          opt.builds[key] = E.normalize(opt.backups[key]);
          save();
          message = '已载入备份';
        }
        break;
      default:
        return false;
    }
    showPanel('workshop', true);
    if (message) $('.saveFlag').textContent = message;
    return true;
  }
  return { vehicle, desk, stop, mount, adjust, act, current };
})();
