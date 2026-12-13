'use strict';
const $ = (q) => document.querySelector(q);
const $$ = (q) => [...document.querySelectorAll(q)];
const home = $('#home'),
  raceScreen = $('#race'),
  modal = $('#modal');
const defaults = {
  track: 0,
  mode: 0,
  difficulty: 1,
  paint: 0,
  model: 0,
  toyModel: 0,
  quality: 1,
  sound: true,
  effects: 71,
  music: 39,
  auto: false,
  reduce: matchMedia('(prefers-reduced-motion: reduce)').matches,
};
const saveID = 'coast-rush.v2';
const db = { best: {}, races: 0, wins: 0, top: 0, options: { ...defaults } };
try {
  const saved = JSON.parse(localStorage.getItem(saveID));
  if (saved?.options && saved?.best) {
    Object.assign(db, saved);
    db.options = { ...defaults, ...saved.options };
  }
} catch {
  /* A private browser may disable storage. Racing still works in memory. */
}
// V1 ran on different geometry, so old timing ghosts are not valid on the new routes.
try {
  if (!localStorage.getItem(saveID)) {
    const old = JSON.parse(localStorage.getItem('coast-rush.v1'));
    if (old?.options) {
      Object.assign(db.options, old.options);
      db.races = old.races || 0;
      db.wins = old.wins || 0;
      db.top = old.top || 0;
    }
  }
} catch {}
const opt = db.options;
Engineering.migrate(opt);
let studio = null,
  filmTime = 0,
  filmStarted = 0;
const roll = $('#cinema');
function showCar(el, menu = false) {
  const toy = !!Racing.tracks[opt.track].toy;
  try {
    studio ??= new Showroom();
    studio.mount(el, toy ? opt.toyModel : opt.model, opt.paint, toy, menu, Workshop.current().fit);
  } catch (err) {
    console.error(err);
    el.innerHTML = heroArt(opt.paint);
  }
}
const sound = new Soundscape(opt);
const hud = new Dashboard($('#hud'));
let game = null,
  renderer = null,
  screen = 'home',
  panel = '',
  parentPanel = '',
  isPB = false;
let lastFrame = 0,
  elapsed = 0,
  resumeTimer = 0,
  frame = 0,
  toastTimer,
  resizeTimer;
const keys = new Set(),
  pointers = new Map();
let touch = matchMedia('(pointer:coarse)').matches;
function toast(text) {
  const el = $('#toast');
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2000);
}
function save() {
  try {
    localStorage.setItem(saveID, JSON.stringify(db));
  } catch {
    toast('无法访问本地存储，本次进度仅在当前页面保留');
  }
}
function soundIcon() {
  const el = $('[data-do="sound"]');
  el.innerHTML = icon(opt.sound ? 'sound' : 'mute');
  el.title = opt.sound ? '静音 (M)' : '开启声音 (M)';
  el.setAttribute('aria-label', el.title);
}
function paintCover() {
  const c = $('#cover'),
    k = Math.min(devicePixelRatio, 2560 / Math.max(innerWidth, innerHeight));
  const portrait = innerWidth / innerHeight < 1.05;
  c.width = Math.max(1, Math.round(innerWidth * k));
  c.height = Math.max(1, Math.round(innerHeight * k));
  Scenery.cover(c, opt.track, portrait);
  const ctx = Workshop.current(),
    track = ctx.track;
  $('.courseTitle small').textContent = `0${opt.track + 1}　/　${track.en}`;
  $('.courseTitle b').textContent = track.name;
  $('.courseTitle span').textContent =
    `${opt.mode ? '计时赛' : '竞速赛'}　·　${(track.length / 1000).toFixed(2)} KM`;
  $('.driverLicense small').textContent = `${db.races} 场　 /　 ${db.wins} 胜`;
  $('#activeCar').textContent = ctx.name;
  $('.stagePips').innerHTML = Racing.tracks
    .map((t) => `<i class="${t.id === opt.track ? 'lit' : ''}"></i>`)
    .join('');
  if (opt.model !== 0 || track.toy || JSON.stringify(ctx.build) !== JSON.stringify(Engineering.normalize())) {
    $('#hero').dataset.paint = '3D';
    showCar($('#hero'), true);
  } else if ($('#hero').dataset.paint !== String(opt.paint) || !$('#hero svg')) {
    $('#hero').innerHTML = heroArt(opt.paint);
    $('#hero').dataset.paint = opt.paint;
  }
}
function menu() {
  screen = 'home';
  game = null;
  resetInput();
  sound.drive(null, false);
  cancelAnimationFrame(frame);
  dismiss();
  home.hidden = false;
  raceScreen.hidden = true;
  paintCover();
}
function dismiss() {
  Workshop.stop();
  if (modal.open) modal.close();
  modal.replaceChildren();
  panel = '';
  parentPanel = '';
}
function showPanel(name, refresh = false) {
  Workshop.stop();
  const last = panel,
    oldFocus = document.activeElement;
  const scroll = modal.scrollTop;
  const fittingScroll = modal.querySelector('.fitting')?.scrollTop || 0;
  if (!refresh) parentPanel = last;
  panel = name;
  modal.dataset.panel = name;
  if (name === 'workshop') modal.innerHTML = Workshop.desk();
  else if (name === 'events') modal.innerHTML = Panels.events(opt, db);
  else if (name === 'garage') modal.innerHTML = Panels.garage(opt);
  else if (name === 'settings') modal.innerHTML = Panels.settings(opt);
  else if (name === 'records') modal.innerHTML = Panels.records(db);
  else if (name === 'help') modal.innerHTML = Panels.help();
  else if (name === 'pause') modal.innerHTML = Panels.pause(game);
  else if (name === 'result') modal.innerHTML = Panels.result(game, db, isPB);
  if (!modal.open) modal.showModal();
  if (name === 'garage') showCar($('.model'));
  if (name === 'workshop') {
    try {
      Workshop.mount();
    } catch (err) {
      console.error(err);
      $('.labModel').textContent = '3D 视图需要 WebGL 2 支持';
    }
    if (refresh && oldFocus.dataset.do !== 'part' && oldFocus.dataset.do !== 'family')
      $('.fitting').scrollTop = fittingScroll;
  }
  const target = refresh
    ? [...modal.querySelectorAll('button')].find(
        (el) => el.dataset.do === oldFocus.dataset.do && el.dataset.value === oldFocus.dataset.value
      )
    : modal.querySelector('.hot');
  target?.focus({ preventScroll: true });
  modal.scrollTop = refresh ? scroll : 0;
}
function closePanel() {
  if (panel === 'workshop' && parentPanel === 'garage') return showPanel('garage');
  if (panel === 'pause') return resume();
  if (panel === 'result') return menu();
  if (panel === 'help' && parentPanel === 'settings') return showPanel('settings');
  if (screen === 'paused') return showPanel('pause');
  dismiss();
  if (screen === 'home') paintCover();
}
function resetInput() {
  keys.clear();
  pointers.clear();
  $$('[data-pad].held').forEach((el) => el.classList.remove('held'));
}
function startRace() {
  dismiss();
  screen = 'loading';
  $('#loading b').textContent = Racing.tracks[opt.track].name;
  $('#loading').hidden = false;
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      try {
        begin();
      } catch (err) {
        console.error(err);
        menu();
        toast('3D 场景载入失败，请使用支持 WebGL 2 的浏览器');
      } finally {
        $('#loading').hidden = true;
      }
    })
  );
}
function begin() {
  hud.root.hidden = false;
  roll.hidden = true;
  cancelAnimationFrame(frame);
  dismiss();
  resetInput();
  game = new Racing.Race({ ...opt, ghost: db.best[`${opt.track}-1`]?.ghost });
  screen = 'running';
  home.hidden = true;
  raceScreen.hidden = false;
  if (!renderer) renderer = new RoadView($('#view'));
  if (renderer.quality !== opt.quality) renderer.resize(opt.quality);
  renderer.load(game);
  renderer.draw(0, opt.reduce, touch);
  hud.start(game, touch);
  elapsed = 0;
  resumeTimer = 0;
  lastFrame = performance.now();
  frame = requestAnimationFrame(loop);
}
function pause() {
  if (screen !== 'running') return;
  cancelAnimationFrame(frame);
  resetInput();
  screen = 'paused';
  sound.drive(null, false);
  showPanel('pause');
}
function resume() {
  if (screen !== 'paused') return;
  dismiss();
  resetInput();
  screen = 'running';
  resumeTimer = game.countdown ? 0 : 2;
  lastFrame = performance.now();
  frame = requestAnimationFrame(loop);
}
function finish() {
  screen = 'cinema';
  filmTime = 0;
  roll.hidden = false;
  hud.root.hidden = true;
  $('.cineBottom strong').textContent = game.vehicleName + '　 /　' + Racing.time(game.time);
  sound.drive(null, false);
  resetInput();
  const key = `${game.track.id}-${game.mode}`;
  db.races++;
  if (!game.mode && game.place === 1) db.wins++;
  db.top = Math.max(db.top, game.bestSpeed);
  isPB = !db.best[key] || game.time < db.best[key].time;
  if (isPB) db.best[key] = { time: game.time, ghost: game.mode ? game.rec : undefined };
  save();
  delete roll.dataset.shot;
  sound.startFinish(renderer.filmLength);
  filmStarted = performance.now();
  replay(filmStarted);
}
function endFilm() {
  if (screen !== 'cinema') return;
  cancelAnimationFrame(frame);
  sound.endFinish();
  roll.hidden = true;
  screen = 'result';
  showPanel('result');
}
function replay(now) {
  if (screen !== 'cinema') return;
  // Use elapsed time, not the capped animation delta, to keep the cut on beat
  // and avoid an extra wait for the board on slow or backgrounded devices.
  const previous = filmTime;
  filmTime = Racing.clamp((now - filmStarted) / 1000, 0, renderer.filmLength);
  const shot = renderer.draw(Math.min(filmTime - previous, 0.075), opt.reduce, touch, filmTime);
  if (roll.dataset.shot !== String(shot)) {
    roll.dataset.shot = shot;
    $('.cineTop b').textContent = shot === 0 ? '01 / 02　终点线' : '02 / 02　航拍';
  }
  if (filmTime >= renderer.filmLength) endFilm();
  else frame = requestAnimationFrame(replay);
}
function camera() {
  if (screen !== 'running') return;
  const dir = renderer.director;
  dir.cam = (dir.cam + 1) % 3;
  game.notify(['追尾视角', '远景视角', '引擎盖视角'][dir.cam], 0.94);
}
function controls() {
  const pads = [...pointers.values()];
  const held = (key) => keys.has(key) || pads.includes(key);
  return {
    turn:
      Number(held('right') || held('ArrowRight') || held('KeyD')) -
      Number(held('left') || held('ArrowLeft') || held('KeyA')),
    gas: touch || opt.auto || held('ArrowUp') || held('KeyW'),
    brake: held('brake') || held('ArrowDown') || held('KeyS'),
    drift: held('drift') || held('Space'),
    boost: held('boost') || held('ShiftLeft') || held('ShiftRight'),
  };
}
function loop(now) {
  if (screen !== 'running') return;
  const dt = Racing.clamp((now - lastFrame) / 1000, 0, 0.125);
  lastFrame = now;
  const input = controls();
  if (resumeTimer > 0) {
    const n = Math.ceil(resumeTimer);
    resumeTimer = Math.max(0, resumeTimer - dt);
    if (n !== Math.ceil(resumeTimer)) sound.cue(resumeTimer ? 'tick' : 'go');
  } else {
    elapsed += dt;
    while (elapsed >= Racing.step) {
      game.update(Racing.step, input);
      elapsed -= Racing.step;
    }
    for (const name of game.events) sound.cue(name);
    game.events.length = 0;
    if (!game.done) sound.drive(game.player, input.gas);
    renderer.draw(dt, opt.reduce, touch);
  }
  hud.update(game, resumeTimer, touch || opt.auto);
  if (game.done) {
    finish();
    return;
  }
  frame = requestAnimationFrame(loop);
}
function fullscreen() {
  const promise = document.fullscreenElement
    ? document.exitFullscreen?.()
    : document.documentElement.requestFullscreen?.();
  if (!promise) toast('当前浏览器不支持全屏');
  else promise.catch(() => toast('请在独立浏览器窗口中使用全屏'));
}
function action(key, value) {
  sound.unlock();
  if (key !== 'sound') sound.cue('tap');
  if (panel === 'workshop' && Workshop.act(key, value)) return;
  switch (key) {
    case 'skip':
      endFilm();
      break;
    case 'camera':
      camera();
      break;
    case 'start':
    case 'restart':
      startRace();
      break;
    case 'nextRace':
      opt.track = (opt.track + 1) % Racing.tracks.length;
      save();
      startRace();
      break;
    case 'home':
      menu();
      break;
    case 'workshop':
    case 'events':
    case 'settings':
    case 'garage':
    case 'help':
    case 'records':
      showPanel(key);
      break;
    case 'pause':
      pause();
      break;
    case 'resume':
      resume();
      break;
    case 'close':
      closePanel();
      break;
    case 'fullscreen':
      fullscreen();
      break;
    case 'prev':
    case 'next':
      opt.track = (opt.track + (key === 'next' ? 1 : -1) + Racing.tracks.length) % Racing.tracks.length;
      save();
      paintCover();
      break;
    case 'sound':
    case 'auto':
    case 'reduce':
      opt[key] = !opt[key];
      save();
      sound.levels();
      soundIcon();
      if (key === 'sound' && opt.sound) sound.cue('tap');
      if (panel === 'settings') showPanel(panel, true);
      break;
    case 'track':
    case 'mode':
    case 'difficulty':
    case 'quality':
    case 'model':
    case 'toyModel':
    case 'paint':
      opt[key] = value;
      save();
      showPanel(panel, true);
      if (key === 'quality' && renderer) {
        renderer.resize(opt.quality);
        if (screen === 'paused') renderer.draw(0, opt.reduce, touch);
      }
      break;
  }
}
modal.addEventListener('cancel', (e) => {
  e.preventDefault();
  closePanel();
});
modal.addEventListener('pointerdown', (e) => {
  if (e.target !== modal) return;
  const b = modal.getBoundingClientRect();
  if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) {
    e.preventDefault();
    closePanel();
  }
});
document.addEventListener('click', (e) => {
  const button = e.target.closest('button[data-do]');
  if (!button) return;
  action(button.dataset.do, Number(button.dataset.value));
});
modal.addEventListener('input', (e) => {
  const el = e.target;
  if (el.type !== 'range') return;
  if (el.dataset.adjust) return Workshop.adjust(el);
  opt[el.dataset.key] = Number(el.value);
  el.nextElementSibling.value = el.value;
  sound.levels();
  save();
});
const drivingKeys = [
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'KeyW',
  'KeyS',
  'KeyA',
  'KeyD',
  'Space',
  'ShiftLeft',
  'ShiftRight',
];
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey) return;
  const k = e.code;
  if (screen === 'cinema' && ['Escape', 'Enter', 'Space'].includes(k)) {
    e.preventDefault();
    if (!e.repeat) endFilm();
    return;
  }
  if (k === 'KeyC' && !e.repeat) camera();
  if (k === 'KeyM' && !e.repeat) {
    action('sound');
    return;
  }
  if (k === 'KeyF' && !e.repeat) {
    action('fullscreen');
    return;
  }
  if (modal.open) {
    if (k === 'KeyP' && panel === 'pause' && !e.repeat) {
      e.preventDefault();
      resume();
    }
    return;
  }
  if (screen === 'running') {
    if (drivingKeys.includes(k)) {
      e.preventDefault();
      keys.add(k);
      if (touch && !pointers.size) {
        touch = false;
        hud.root.classList.remove('mobile');
      }
    } else if ((k === 'Escape' || k === 'KeyP') && !e.repeat) {
      e.preventDefault();
      pause();
    }
    return;
  }
  if (screen === 'home' && !e.repeat) {
    if (k === 'KeyG') action('garage');
    if (k === 'KeyT') action('workshop');
    if (k === 'KeyH') action('help');
    if (k === 'ArrowLeft' || k === 'ArrowRight') {
      e.preventDefault();
      action(k === 'ArrowLeft' ? 'prev' : 'next');
    }
    if (k === 'Enter' && document.activeElement === document.body) {
      e.preventDefault();
      action('start');
    }
  }
});
document.addEventListener('keyup', (e) => keys.delete(e.code));
document.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'touch' && !touch) {
    touch = true;
    hud.root.classList.add('mobile');
  }
  const button = e.target.closest('[data-pad]');
  if (screen !== 'running' || !button) return;
  e.preventDefault();
  button.setPointerCapture(e.pointerId);
  button.classList.add('held');
  pointers.set(e.pointerId, button.dataset.pad);
});
// Sliding a thumb between adjacent buttons changes the action without releasing the other thumb.
document.addEventListener('pointermove', (e) => {
  if (!pointers.has(e.pointerId)) return;
  const target = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-pad]');
  const old = pointers.get(e.pointerId);
  if (!target || target.dataset.pad === old) return;
  pointers.set(e.pointerId, target.dataset.pad);
  if (![...pointers.values()].includes(old)) $(`[data-pad=${old}]`).classList.remove('held');
  target.classList.add('held');
});
function lift(e) {
  const pad = pointers.get(e.pointerId);
  if (!pad) return;
  pointers.delete(e.pointerId);
  if (![...pointers.values()].includes(pad)) $(`[data-pad="${pad}"]`).classList.remove('held');
}
for (const evt of ['pointerup', 'pointercancel', 'lostpointercapture']) document.addEventListener(evt, lift);
raceScreen.addEventListener('contextmenu', (e) => e.preventDefault());
window.addEventListener('blur', () => {
  resetInput();
  pause();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause();
  sound.hidden = document.hidden;
  sound.levels();
});
document.addEventListener('fullscreenchange', () => {
  const full = !!document.fullscreenElement,
    btn = $('[data-do="fullscreen"]');
  btn.innerHTML = icon(full ? 'shrink' : 'expand');
  btn.title = full ? '退出全屏 (F)' : '全屏 (F)';
  btn.setAttribute('aria-label', btn.title);
});
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    if (renderer) {
      renderer.resize(opt.quality);
      if (game) renderer.draw(0, opt.reduce, touch, game.done ? filmTime : null);
    }
    if (screen === 'home' && !modal.open) paintCover();
  }, 110);
});
$$('[data-icon]').forEach((el) => (el.innerHTML = icon(el.dataset.icon)));
soundIcon();
paintCover();
