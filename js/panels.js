// Menus are ordinary DOM controls: tab/enter, focus restoration and touch all work without a game loop.
const Panels = (() => {
  const slashes = '<i class="slashes" aria-hidden="true"></i>';
  const button = (action, label, ico = '', style = 'plain') =>
    `<button data-do="${action}" class="${style}">${ico ? icon(ico) : ''}${label}</button>`;
  const title = (zh, en) =>
    `<header><div><small>${slashes}${en}</small><h2 id="panelTitle">${zh}</h2></div><button class="round" data-do="close" aria-label="返回">${icon('close')}</button></header>`;
  const group = (key, labels, now) =>
    `<div class="switch">${labels.map((label, i) => `<button data-do="${key}" data-value="${i}" aria-pressed="${now === i}">${label}</button>`).join('')}</div>`;
  const row = (label, b) => `<div class="row"><b>${label}</b>${b}</div>`;
  const option = (key, label, options) =>
    row(
      label,
      `<button class="toggle" role="switch" aria-checked="${options[key]}" data-do="${key}" aria-label="${label}"></button>`
    );
  const volume = (key, label, v) =>
    row(
      label,
      `<div class="range"><input type="range" aria-label="${label}" data-key="${key}" min="0" max="100" value="${v}"><output>${v}</output></div>`
    );
  const stat = (name, v) => `<div><b>${v}</b><small>${name}</small></div>`;
  function events(o, db) {
    const t = Racing.tracks[o.track];
    return (
      title('赛事选择', 'RACE SETUP') +
      `<div class="trackCards">${Racing.tracks
        .map(
          (track) => `<button data-do="track" data-value="${track.id}" aria-pressed="${o.track === track.id}">
      <img src="${RoadView.previews[track.id]}" alt="" draggable="false" /><span class="tag">0${track.id + 1}</span>
      <div class="cardName">${track.name}<small>${(track.length / 1000).toFixed(2)} KM</small></div><p>${track.desc}</p></button>`
        )
        .join('')}</div>
      ${row('比赛模式', group('mode', ['竞速赛', '计时赛'], o.mode))}
      ${o.mode ? `<p class="tip">单人冲刺刷新用时。完成首场后，即可挑战自己的最佳幽灵车。</p>` : row('对手难度', group('difficulty', ['休闲', '标准', '专家'], o.difficulty))}
      <footer><span class="record">${icon('clock')} 个人最佳 <b>${Racing.time(db.best[`${t.id}-${o.mode}`]?.time)}</b></span>${button('start', '开始比赛', 'track', 'hot')}</footer>`
    );
  }
  function garage() {
    return Workshop.vehicle();
  }
  function records(db) {
    return (
      title('最佳纪录', 'PERSONAL BESTS') +
      `<div class="stats">${stat('完赛次数', db.races)}${stat('夺冠次数', db.wins)}${stat('最高时速', Math.round(db.top * 3.6) + ' <em>KM/H</em>')}</div>
      <div class="scoreTable"><div class="tableHead"><span>赛道</span><span>竞速赛</span><span>计时赛</span></div>
      ${Racing.tracks.map((t) => `<div><strong>${t.name}</strong>${[0, 1].map((m) => `<b>${Racing.time(db.best[`${t.id}-${m}`]?.time)}</b>`).join('')}</div>`).join('')}</div>
      <footer><span class="record">纪录保存在本机浏览器</span>${button('close', '返回', 'back')}</footer>`
    );
  }
  function help() {
    const keys = [
      ['油门', 'W', '↑'],
      ['刹车', 'S', '↓'],
      ['转向', 'A D', '← →'],
      ['漂移', 'Space'],
      ['氮气', 'Shift'],
      ['暂停', 'Esc', 'P'],
      ['车库 / 改装', 'G', 'T'],
      ['切换视角', 'C'],
      ['跳过回放', 'Enter'],
    ];
    return (
      title('操作指南', 'DRIVING GUIDE') +
      `<div class="commands">${keys.map(([s, ...ks]) => `<div><b>${s}</b><span>${ks.map((k) => `<kbd>${k}</kbd>`).join(' / ')}</span></div>`).join('')}</div>
      <ul class="guide"><li><b>抢占内道</b>　提前转向，急弯前松油或刹车。擦墙、开出白线都会减速。</li>
      <li><b>漂移蓄能</b>　车速超过 76 km/h，转向时按住漂移键。跟车和超车也能蓄能。</li>
      <li><b>氮气冲刺</b>　直道上按住氮气键消耗能量。驶过蓝色箭头可加速并补充 26 点能量。</li>
      <li><b>车损</b>　左下方分区图由青转黄、红。前杠影响加速，尾翼影响氮气，侧裙影响极速，前后轮分别影响转向和抓地。与对手碰撞会让双方受损，强烈撞击会产生爆燃。重开比赛可修复。</li><li><b>性能改装</b>　每辆车独立保存。改装台用当前赛道路面估算无氮气的 30 秒直线末速、0–100 km/h、100–0 km/h 和 160 km/h 抓地力。悬挂测试使用同一段海湾颠簸路面。</li><li><b>触屏驾驶</b>　默认自动加速，左手转向，右手刹车、漂移和冲刺。设置里也可开启键盘自动油门。</li></ul>
      <footer>${button('close', '知道了', 'check', 'hot')}</footer>`
    );
  }
  function settings(o) {
    return (
      title('游戏设置', 'OPTIONS') +
      `<div class="settings">${option('sound', '游戏声音', o)}${volume('effects', '音效音量', o.effects)}${volume('music', '音乐音量', o.music)}
      ${row('画面质量', group('quality', ['流畅', '高清'], o.quality))}${option('reduce', '减少镜头晃动', o)}${option('auto', '键盘自动油门', o)}</div>
      <footer>${button('help', '操作指南', 'gamepad')}${button('close', '完成', 'check', 'hot')}</footer>`
    );
  }
  function pause(r) {
    return (
      title('比赛暂停', 'PAUSED') +
      `<p class="pauseInfo">${r.track.name}　/　${r.mode ? '计时赛' : '竞速赛'}　·　${Racing.time(r.time)}</p>
      <div class="pauseButtons">${button('resume', '继续比赛', 'play', 'hot')}${button('restart', '重新开始', 'reset')}${button('settings', '游戏设置', 'settings')}${button('home', '返回主菜单', 'back')}</div>`
    );
  }
  function result(r, db, isPB) {
    const board = r.mode
      ? ''
      : `<div class="ranking"><div class="rankRow labels"><span>名次</span><span>车手 / 车况</span><span>车型</span><span>总用时</span><span>差距</span></div>${r.standings.map((s, i) => `<div class="rankRow ${s.you ? 'you' : ''}" style="--order:${i}"><strong>${String(i + 1).padStart(2, '0')}</strong><span>${s.name}<small class="finalHealth" title="剩余车况">${s.condition}%</small></span><span><i style="background:${PAINTS[s.paint][2]}"></i>${Racing.modelName(s.model, r.track.toy)}</span><b>${Racing.time(s.time)}</b><span>${i ? '+' + (s.time - r.standings[0].time).toFixed(3) : '领跑'}</span></div>`).join('')}</div>`;
    const best = db.best[`${r.track.id}-${r.mode}`].time;
    return (
      title(r.mode ? '计时完成' : r.place === 1 ? '夺得冠军！' : '冲过终点！', 'FINISH') +
      `
      <div class="resultStripe"><div class="finishPlace">${r.mode ? icon('clock') : `<i>${r.place}</i><span> / 8</span>`}</div>
      <div><small>${r.track.name}　·　${r.mode ? '计时赛' : '竞速赛'}</small><b>${Racing.time(r.time)}</b></div></div>
      <div class="pb">${icon('trophy')} ${isPB ? '刷新个人最佳！' : '个人最佳　' + Racing.time(best)}${r.mode && isPB ? '　·　幽灵已更新' : ''}</div>
      <div class="stats">${stat('最高时速', Math.round(r.bestSpeed * 3.6) + ' <em>KM/H</em>')}${stat('漂移时间', r.driftTime.toFixed(1) + ' <em>S</em>')}${r.mode ? stat('赛道长度', (r.track.length / 1000).toFixed(2) + ' <em>KM</em>') : stat('超越对手', r.over)}</div>
      ${board}<footer>${button('home', '主菜单', 'back')}${button('restart', '再来一局', 'reset')}${button('nextRace', '下一赛道', 'next', 'hot')}</footer>`
    );
  }
  return { events, garage, settings, help, records, pause, result };
})();
