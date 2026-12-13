const paceSymbols = {
  bend: 'M10 35V24 Q10 9 27 9 H33 M25 2L33 9 25 16',
  sharp: 'M10 35V9 H33 M25 2L33 9 25 16',
  hairpin: 'M8 35V14 A12 12 0 1 1 32 14V32 M25 24L32 32 39 24',
  up: 'M3 32L33 6 M21 6H33V18',
  down: 'M3 7L33 33M20 33H33V20',
  rough: 'M3 27 Q8 7 14 27 Q20 7 26 27 Q32 7 37 27',
  jump: 'M2 31L12 23M16 19Q26 3 36 22 M27 20L36 22 37 13',
  loop: 'M2 33H20 A13 13 0 1 0 14 31L37 36M32 29L37 36 30 39',
  spiral: 'M5 35L28 27C52 20 8 10 6 21C4 28 24 19 29 7 M21 8L31 5 33 14',
  roll: 'M1 21H9C21 21 17 7 12 7C1 7 20 39 30 31C37 26 27 21 23 21H39M33 14L39 21 33 28',
  finish: 'M8 37V5H35V24H8M17 6V24M26 6V24M9 14H35',
};
const carPlan = [
  'M14 16L19 6Q38 1 57 6L62 16 56 26H20Z',
  'M14 99L23 94H53L62 99 59 111H17Z',
  'M15 43L23 50V81L15 91Z',
  'M61 43L53 50V81L61 91Z',
  'M6 20H15V42H6Z',
  'M61 20H70V42H61Z',
  'M6 77H15V98H6Z',
  'M61 77H70V98H61Z',
];
function planView() {
  return `<svg viewBox="0 0 76 116" class="plan" aria-label="车辆损伤分区图"><path d="M10 22L14 8Q38-4 62 8L66 22V101L59 113H17L10 101Z" fill="#0b1730" stroke="#d3edff" stroke-width="2"/><path d="M21 29H55L50 47H26ZM25 83H51L56 92H20Z" fill="#556a82"/><rect x="26" y="50" width="24" height="30" rx="4" fill="#c0d0e0"/>${carPlan.map((d, i) => `<path data-region="${i}" d="${d}"><title>${Racing.parts[i]}</title></path>`).join('')}</svg>`;
}
class Dashboard {
  constructor(root) {
    this.root = root;
    const pad = (id, content, label) => `<button data-pad="${id}" aria-label="${label}">${content}</button>`;
    root.innerHTML = `
      <div class="raceStatus"><div class="placing"><b>8</b><span>/ 8</span></div><div class="timer"><small>${icon('clock')}<span></span></small><b>00:00.000</b></div></div>
      <div class="pace" hidden></div><div class="progress"><div><span></span><b></b></div><div class="rail"><i></i></div></div>
      <div class="homeActions"><button data-do="camera" class="round" title="切换视角 (C)" aria-label="切换视角"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 7H7L9 4H15L17 7H21V20H3Z"/><circle cx="12" cy="13" r="4"/></svg></button><button data-do="pause" class="round" title="暂停 (Esc)" aria-label="暂停">${icon('pause')}</button></div>
      <div class="dial"><div class="tacho"><i></i></div><div class="tachLabel"><span></span><b></b></div><div class="speed"><b>0</b><div><i>1</i><small>KM/H</small></div></div>
      <div class="nitro">${icon('bolt')}<div class="charge"><i></i></div><b>58</b></div></div>
      <div class="signal" hidden><span class="turnIcon"></span><div><b></b><small></small></div><i></i><span class="subturn"></span></div>
      <div class="floatText"></div>
      <div class="telemetry"><svg class="mini" viewBox="0 0 114 148"></svg><div class="health">${planView()}<div class="integrity">车况<b></b></div></div></div>
      <div class="malfunction" hidden></div><div class="rivalImpact" hidden></div>
      <div class="count"><small></small><b></b></div>
      <div class="keys"><span><kbd>W</kbd> 加速</span><span><kbd>←</kbd> <kbd>→</kbd> 转向</span><span><kbd>Space</kbd> 漂移</span><span><kbd>Shift</kbd> 氮气</span></div>
      <div class="touch"><div class="steering">${pad('left', icon('prev'), '向左')}${pad('right', icon('next'), '向右')}</div>
      <div class="pedals">${pad('brake', '刹车', '刹车')}${pad('drift', '漂移', '漂移')}${pad('boost', icon('bolt'), '氮气')}</div></div>`;
    const selectors = {
      pace: '.pace',
      place: '.placing b',
      timer: '.timer b',
      type: '.timer span',
      name: '.progress span',
      fraction: '.progress b',
      bar: '.rail i',
      speed: '.speed b',
      gear: '.speed i',
      nitro: '.nitro b',
      charge: '.charge i',
      count: '.count b',
      sub: '.count small',
      msg: '.floatText',
      signal: '.signal',
      keys: '.keys',
    };
    Object.assign(selectors, {
      turnIcon: '.turnIcon',
      roadNote: '.signal b',
      metres: '.signal small',
      subturn: '.subturn',
      health: '.integrity b',
      fault: '.malfunction',
      map: '.mini',
      rival: '.rivalImpact',
      tacho: '.tacho i',
      rpm: '.tachLabel span',
      heat: '.tachLabel b',
    });
    this.parts = Array.from(root.querySelectorAll('[data-region]'));
    for (const [key, selector] of Object.entries(selectors)) this[key] = root.querySelector(selector);
  }
  start(r, touch) {
    this.place.parentElement.hidden = !!r.mode;
    this.root.classList.toggle('mobile', touch);
    this.type.textContent = r.mode ? '计时赛' : '竞速赛';
    this.name.textContent = r.track.name;
    this.sub.textContent = r.ghostData ? '挑战最佳幽灵车' : r.mode ? '刷新个人最佳用时' : '超越 7 名对手';
    this.note = null;
    this.impactCount = -1;
    const pts = r.track.points,
      x = pts.map((a) => a[0]),
      z = pts.map((a) => a[1]);
    const minX = Math.min(...x),
      minZ = Math.min(...z),
      dx = Math.max(...x) - minX,
      dz = Math.max(...z) - minZ;
    const k = Math.min(84 / dx, 128 / dz);
    this.path = pts.map(([a, b]) => [57 + (a - minX - dx / 2) * k, 74 + (b - minZ - dz / 2) * k]);
    const d = 'M' + this.path.map(([a, b]) => a.toFixed(2) + ' ' + b.toFixed(2)).join('L');
    this.map.innerHTML = `<path d="${d}" fill="none" stroke="#0b1426c9" stroke-width="7"/><path d="${d}" fill="none" stroke="#edefffbd" stroke-width="3"/>${[...r.ai, r.player].map((a) => `<circle r="${a === r.player ? 4.7 : 2.35}" stroke="${a === r.player ? 'white' : '#071424'}" stroke-width="1.1" fill="${a === r.player ? '#ff6429' : 'white'}"/>`).join('')}`;
    this.dots = [...this.map.querySelectorAll('circle')];
    this.update(r, 0, false);
  }
  update(r, resume, automatic) {
    const p = r.player,
      frac = p.z / r.track.length;
    const set = (el, v) => {
      if (el.textContent !== String(v)) el.textContent = v;
    };
    set(this.timer, Racing.time(r.time));
    set(this.place, r.place);
    set(this.fraction, `${Math.floor(frac * 100)}%`);
    this.pace.hidden = r.delta === null || r.time < 1;
    if (!this.pace.hidden) {
      set(this.pace, (r.delta > 0 ? '落后 ' : '领先 ') + Math.abs(r.delta).toFixed(2) + ' s');
      this.pace.classList.toggle('behind', r.delta > 0);
    }
    this.bar.style.transform = `scaleX(${frac})`;
    set(this.speed, Math.round(p.v * 3.6));
    set(this.gear, p.v > 1 ? p.gear : 'N');
    set(this.rpm, Math.round(p.rpm / 10) * 10 + ' RPM');
    this.tacho.style.transform = `scaleX(${p.rpm / r.tune.redline})`;
    set(this.heat, p.heat > 0.86 ? '过热降功率' : p.shift ? '换挡' : Math.round(72 + p.heat * 42) + '°C');
    this.heat.classList.toggle('overheat', p.heat > 0.86);
    this.rival.hidden = !(r.time < r.rivalUntil);
    if (!this.rival.hidden) set(this.rival, r.rivalMessage);
    this.charge.style.transform = `scaleX(${p.nitro * 0.01})`;
    set(this.nitro, Math.round(p.nitro));
    this.root.classList.toggle('boosting', p.boost || p.pad > 0);
    const count =
      resume > 0 ? Math.ceil(resume) : r.countdown > 0 ? Math.ceil(r.countdown) : r.time < 0.75 ? 'GO!' : '';
    if (this.count.textContent !== String(count)) {
      set(this.count, count);
      this.count.parentElement.hidden = !count;
      if (count)
        this.count.animate(
          [
            { transform: 'scale(1.28)', opacity: 0.55 },
            { transform: 'scale(1)', opacity: 1 },
          ],
          { duration: 230, easing: 'ease-out' }
        );
    }
    if (resume > 0) set(this.sub, '继续比赛');
    else if (!r.countdown) set(this.sub, '');
    this.keys.hidden = automatic || (r.time > 2.5 && p.v > 2);
    if (!this.keys.hidden && r.countdown <= 0 && r.time >= 2.5 && p.v <= 2 && this.keys.dataset.idle !== 'yes') {
      this.keys.dataset.idle = 'yes';
      this.keys.classList.add('idle');
    } else if (this.keys.dataset.idle === 'yes' && (r.countdown > 0 || p.v > 2)) {
      this.keys.dataset.idle = '';
      this.keys.classList.remove('idle');
    }
    const msg = p.off
      ? '驶回赛道'
      : r.hudTime > 0
        ? r.message
        : p.boost
          ? '氮气加速'
          : p.drifting
            ? '漂移蓄能'
            : p.slip > 0.4
              ? '尾流蓄能'
              : '';
    set(this.msg, msg);
    this.msg.hidden = !msg || !!count;
    this.msg.classList.toggle('warn', p.off);
    const n = r.track.noteAt(p.z);
    const showIcon = (el, n) => {
      el.innerHTML = n
        ? `<svg viewBox="0 0 41 41" fill="none" stroke="currentColor" stroke-width="4.3" stroke-linecap="round" stroke-linejoin="round" style="transform:scaleX(${n.deg < 0 ? -1 : 1})"><path d="${paceSymbols[n.icon]}"/></svg>`
        : '';
    };
    this.signal.hidden = !!count;
    if (n !== this.note) {
      this.note = n;
      showIcon(this.turnIcon, n);
      const after = r.track.notes[r.track.notes.indexOf(n) + 1];
      showIcon(this.subturn, after);
      this.subturn.hidden = !after;
      this.subturn.previousElementSibling.hidden = !after;
      set(this.roadNote, n.label);
      if (!count)
        this.signal.animate(
          [
            { opacity: 0, marginTop: '-8px' },
            { opacity: 1, marginTop: '0px' },
          ],
          { duration: 210 }
        );
    }
    this.signal.classList.toggle('near', n.start - p.z < Math.max(53, p.v * 1.51));
    set(
      this.metres,
      n.start > p.z ? Math.ceil(n.start - p.z) + ' m' : n.kind ? '剩余 ' + Math.ceil(n.end - p.z) + ' m' : '现在'
    );
    set(this.name, r.track.section(p.z)[1]);
    for (let j = 0; j < this.dots.length; j++) {
      const car = r.ai[j] || p;
      const pt = this.path[Math.min(this.path.length - 1, Math.floor(car.z / 8))];
      if (pt) this.dots[j].setAttribute('transform', `translate(${pt[0]},${pt[1]})`);
    }
    if (this.impactCount !== r.impacts.length) {
      this.impactCount = r.impacts.length;
      for (let i = 0; i < this.parts.length; i++) {
        const val = r.damage[i];
        this.parts[i].style.fill =
          val > 0.69 ? '#ff3726' : val > 0.329 ? '#ff8535' : val > 0 ? '#ffda50' : '#7be7d5';
        this.parts[i].querySelector('title').textContent =
          Racing.parts[i] + ' ' + Math.round((1 - val) * 100) + '%';
      }
      set(this.health, Math.round(100 - r.damage.reduce((a, b) => a + b, 0) * 12.5) + '%');
      set(this.fault, r.damageMessage);
    }
    this.fault.hidden = r.time >= r.damageUntil;
    this.msg.hidden ||= !this.fault.hidden;
  }
}
