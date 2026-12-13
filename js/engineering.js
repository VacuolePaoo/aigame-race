// Single source of truth for the garage, timed test bench and 120 Hz drivetrain.
// Values are authored for Coast Rush, not manufacturer specifications.
const Engineering = (() => {
  const clamp = (x, a, b) => Math.max(a, Math.min(x, b));
  const groups = ['动力', '传动', '轮组', '悬挂', '车身'];
  const items = [];
  function add(group, id, name, en, choices, weight, description, knobs = []) {
    items.push({ id, group, name, en, choices, weight, description, knobs });
  }
  // Each knob is [storage key, display name, min, max, increment, factory, unit].
  add(
    0,
    'engine',
    '发动机',
    'POWER UNIT',
    ['原厂直列', '锻造短缸', '高转竞技'],
    [0, -8, 16],
    '锻造组改善低速扭矩，高转组提高峰值功率。提高断油转速能延长每挡的速度范围。',
    [['limit', '转速上限', 6800, 8500, 100, 7600, 'rpm']]
  );
  add(
    0,
    'boost',
    '增压器',
    'FORCED INDUCTION',
    ['低惯量', '双涡管', '大截面'],
    [0, 6, 14],
    '增压越高，峰值动力越强，也越容易积热。大截面在高转更有力，但松油再加速有延迟。',
    [['pressure', '增压目标', 0.45, 1.5, 0.05, 0.85, 'bar']]
  );
  add(
    0,
    'cooling',
    '散热器',
    'COOLING',
    ['单排铝芯', '双排宽体', '赛用三排'],
    [0, 5, 11],
    '增加芯体和进风口开度能降低持续高负载下的热衰减，同时增加质量和空气阻力。',
    [['duct', '进风口开度', 20, 100, 5, 60, '%']]
  );
  add(
    0,
    'exhaust',
    '排气系统',
    'EXHAUST',
    ['双腔消声', '等长不锈钢', '钛合金直通'],
    [0, -7, -14],
    '轻量管路减少车重；更低的排气阻力提高中高转功率。'
  );
  add(
    0,
    'nitro',
    '氮气系统',
    'NITROUS',
    ['标准单瓶', '长效双瓶', '高压短喷'],
    [0, 9, 5],
    '流量高时加速更强，氮气也消耗得更快。双瓶偏续航，高压套件适合出弯冲刺。',
    [['flow', '喷射流量', 65, 145, 5, 100, '%']]
  );
  add(
    1,
    'clutch',
    '离合器',
    'CLUTCH',
    ['有机单片', '陶瓷双片', '竞速多片'],
    [0, 2, -3],
    '多片离合器缩短升挡时的动力中断。接合更快有利于冲刺，但低抓地路面更易损失牵引力。',
    [['bite', '接合速率', 65, 135, 5, 100, '%']]
  );
  const gears = [3.5, 2.4, 1.79, 1.4, 1.15, 0.99];
  add(
    1,
    'gear',
    '变速箱',
    'GEARING',
    ['公路六速', '密齿六速', '长齿六速'],
    [0, -4, 4],
    '终传与各挡齿比相乘。数值大，轮上扭矩高；数值小，红线车速高。下方为各挡齿比微调。',
    [
      ['final', '终传比', 3.1, 4.9, 0.05, 4.05, ':1'],
      ...gears.map((g, i) => [
        'g' + i,
        `${i + 1} 挡`,
        ...[
          [2.95, 4.1],
          [2.1, 2.79],
          [1.64, 2.01],
          [1.29, 1.58],
          [1.09, 1.24],
          [0.82, 1.05],
        ][i],
        0.01,
        g,
        ':1',
      ]),
    ]
  );
  add(
    1,
    'drive',
    '驱动布局',
    'DRIVELINE',
    ['后轮驱动', '四轮驱动', '前轮驱动'],
    [0, 65, -29],
    '后驱利于漂移，四驱改善起步但增加传动损耗。前驱更轻，带油入弯时容易推头。'
  );
  add(
    1,
    'diff',
    '差速器',
    'DIFFERENTIAL',
    ['开放加强', '机械限滑', '主动限滑'],
    [0, 4, 9],
    '提高加速锁止可减少单轮空转，但会让出弯转向更迟钝；减速锁止影响收油入弯的稳定性。',
    [
      ['lock', '加速锁止', 5, 95, 5, 35, '%'],
      ['coast', '减速锁止', 0, 85, 5, 20, '%'],
    ]
  );
  add(
    2,
    'tire',
    '轮胎',
    'COMPOUND',
    ['公路胎', '半热熔胎', '雨雪拉力胎'],
    [0, 3, 10],
    '半热熔胎偏干地，拉力胎更适合雨雪和颠簸。偏离适宜胎压会减少前后轴的抓地力。',
    [
      ['psiF', '前胎压', 22, 40, 0.5, 32, 'psi'],
      ['psiR', '后胎压', 22, 40, 0.5, 31, 'psi'],
    ]
  );
  add(
    2,
    'rim',
    '轮圈',
    'WHEELS',
    ['铸造五辐', '锻造六辐', '镁合金网辐'],
    [0, -12, -21],
    '轻量轮圈减少转动惯量和簧下质量。加宽轮距提升横向稳定性，略增风阻。',
    [['trackWidth', '单侧外扩', 0, 45, 5, 0, 'mm']]
  );
  add(
    2,
    'brake',
    '制动器',
    'BRAKES',
    ['通风钢盘', '多活塞套件', '碳陶复合盘'],
    [0, 7, -9],
    '制动压力决定减速上限。过大的偏压会提前耗尽一轴的抓地力，影响刹车距离与转向。',
    [
      ['bias', '前制动占比', 45, 75, 1, 60, '%'],
      ['brakeForce', '制动压力', 70, 130, 5, 100, '%'],
    ]
  );
  add(
    2,
    'rack',
    '转向与定位',
    'ALIGNMENT',
    ['液压齿条', '短齿转向', '可变转向'],
    [0, -2, 2],
    '转向比越小，方向响应越快。负外倾增强弯中抓地，过大则损失直线制动。正前束更稳，负前束入弯更快。',
    [
      ['ratio', '转向比', 11, 20, 0.5, 15, ':1'],
      ['camberF', '前轮外倾', -4, 1, 0.1, -1.2, '°'],
      ['camberR', '后轮外倾', -4, 1, 0.1, -0.9, '°'],
      ['toeF', '前轮前束', -0.5, 0.5, 0.05, 0, '°'],
      ['toeR', '后轮前束', -0.5, 0.5, 0.05, 0.1, '°'],
      ['caster', '主销后倾', 3, 9, 0.5, 6, '°'],
    ]
  );
  add(
    3,
    'spring',
    '悬挂弹簧',
    'SPRINGS',
    ['渐进公路', '低趴短簧', '长行程拉力'],
    [0, -4, 7],
    '硬弹簧抑制俯仰和侧倾，软弹簧更容易吸收冲击。降低车身可减小风阻，但会缩短压缩行程。',
    [
      ['springF', '前弹簧', 38, 108, 2, 62, 'N/mm'],
      ['springR', '后弹簧', 32, 102, 2, 56, 'N/mm'],
      ['height', '车高偏移', -35, 50, 5, 0, 'mm'],
    ]
  );
  add(
    3,
    'damper',
    '减震器',
    'DAMPERS',
    ['双筒液压', '单筒气压', '外置储油罐'],
    [0, 2, 6],
    '压缩阻尼吸收路面冲击，回弹阻尼控制余振。外置储油罐对连续颠簸的隔离最强，轮胎更易贴地。',
    [
      ['compression', '压缩阻尼', 1.4, 5.4, 0.1, 2.6, 'kN·s/m'],
      ['rebound', '回弹阻尼', 1.8, 6.6, 0.1, 3.4, 'kN·s/m'],
    ]
  );
  add(
    3,
    'bar',
    '防倾杆',
    'ANTI-ROLL',
    ['实心公路', '中空运动', '刀片可调'],
    [0, -3, -1],
    '前杆变硬更稳但更易推头，后杆变硬转向更快。两侧刚度共同限制侧倾。',
    [
      ['barF', '前桥刚度', 8, 52, 1, 23, 'N/mm'],
      ['barR', '后桥刚度', 6, 48, 1, 18, 'N/mm'],
    ]
  );
  add(
    4,
    'front',
    '前分流器',
    'SPLITTER',
    ['原厂下唇', '碳纤风刀', '双层扩展'],
    [0, 3, 7],
    '增加前桥下压力，提高高速入弯响应；伸出越长，阻力越高。',
    [['lip', '前唇伸出', 20, 110, 5, 45, 'mm']]
  );
  add(
    4,
    'wing',
    '尾翼',
    'REAR WING',
    ['原厂平翼', '高架单翼', '双层尾翼'],
    [0, 5, 11],
    '增大迎角可提高高速后轴稳定性，但会损失直线速度。碰撞掉翼后不再提供下压力。',
    [['angle', '尾翼迎角', 0, 24, 1, 7, '°']]
  );
  add(
    4,
    'frame',
    '车身骨架',
    'CHASSIS',
    ['原厂骨架', '轻量铝架', '防滚笼'],
    [0, -118, 36],
    '铝合金骨架减轻整车质量，防滚笼更重但能降低碰撞造成的部件损伤。'
  );
  const ev = {
    engine: ['驱动电机', 'E-MOTOR', '单转子', '高扭矩', '双转子'],
    boost: ['逆变器', 'INVERTER', '标准功率', '快速响应', '高压竞技'],
    exhaust: ['电池组', 'BATTERY', '标准电芯', '高密度', '轻量竞速'],
  };
  function catalog(model) {
    if (model !== 9) return items;
    return items.map((it) => {
      if (!ev[it.id]) return it;
      const [name, en, ...choices] = ev[it.id];
      const description = {
        engine: '提高电机转速上限可延长每挡的速度范围。双转子提供更高峰值功率。',
        boost: '提高电流倍率可提升高转输出，但增加热负荷。高压模块蓄能时间更长。',
        exhaust: '高密度与轻量电池组改善放电功率并减少整车质量。',
      }[it.id];
      return {
        ...it,
        name,
        en,
        choices,
        description,
        knobs: it.id === 'boost' ? [['pressure', '电流倍率', 0.45, 1.5, 0.05, 0.85, '×']] : it.knobs,
      };
    });
  }
  const knobs = items.flatMap((i) => i.knobs);
  function normalize(raw = {}) {
    const parts = {},
      values = {};
    for (const { id } of items) parts[id] = [0, 1, 2].includes(raw?.parts?.[id]) ? raw.parts[id] : 0;
    for (const [key, , lo, hi, step, def] of knobs) {
      const n = raw?.values?.[key];
      values[key] = Number.isFinite(n) ? +clamp(lo + Math.round((n - lo) / step) * step, lo, hi).toFixed(3) : def;
    }
    return { parts, values };
  }
  const key = (model, toy) => `${toy ? 'toy' : 'road'}-${model}`;
  function selected(opt, toy) {
    const model = toy ? opt.toyModel : opt.model;
    return normalize(opt.builds?.[key(model, toy)]);
  }
  function migrate(opt) {
    if (!opt.builds) {
      opt.builds = {};
      if (opt.tune === 1 || opt.tune === 2)
        for (const toy of [false, true]) {
          const k = key(toy ? opt.toyModel : opt.model, toy);
          opt.builds[k] = normalize(
            opt.tune === 1
              ? { parts: { engine: 2, gear: 2 }, values: { angle: 4 } }
              : { parts: { tire: 1, bar: 1, damper: 1 }, values: { final: 4.2 } }
          );
        }
    }
    delete opt.tune;
  }
  // Mass (kg), peak power (kW), lateral coefficient, steering response, drag area, wheelbase (m).
  const chassis = [
    [1370, 432, 1, 1, 0.74, 2.85],
    [1435, 485, 1.035, 1.04, 0.69, 2.89],
    [1630, 521, 0.96, 0.94, 0.88, 2.83],
    [1215, 382, 1.05, 1.085, 0.78, 2.5],
    [1875, 551, 0.94, 0.92, 1.02, 2.9],
    [956, 364, 1.16, 1.14, 0.95, 3.03],
    [1080, 321, 0.98, 1.09, 0.79, 2.65],
    [1205, 468, 1.12, 1.07, 0.72, 2.95],
    [1515, 456, 1, 0.99, 0.79, 2.81],
    [1690, 568, 1.04, 1.035, 0.61, 2.82],
  ];
  function setup(raw, model = 0, toy = false) {
    const build = normalize(raw),
      { parts: p, values: v } = build;
    const [base, kw, grip, response, area, wheelbase] = chassis[model];
    const mass = base + items.reduce((sum, it) => sum + it.weight[p[it.id]], 0) + (toy ? 44 : 0);
    const wheelMass = [22, 19, 16.75][p.rim] + (toy ? 4 : 0) + p.tire;
    const power = kw * [1, 1.093, 1.206][p.engine] * [1, 1.032, 1.067][p.exhaust] * (toy ? 1.05 : 1);
    const pressure = v.pressure * [1, 1.24, 1.54][p.boost];
    const peak = power * (1 + (pressure - 0.85) * 0.193);
    // Scale the gaps in log space to keep the box ordered even at opposing slider limits.
    const speedRatios = gears.map(
      (_, i) => Math.pow(v['g' + i], [1, 0.9, 1.094][p.gear]) * v.final * [1, 1.041, 0.89][p.gear]
    );
    const rpmPerSpeed = speedRatios.map((r) => (r * 60) / (Math.PI * 2 * 0.35));
    const max = v.limit / rpmPerSpeed.at(-1);
    const ride = (v.height + [0, -17, 17][p.spring]) / 1000;
    const frontArea = ([0.18, 0.34, 0.53][p.front] * v.lip) / 45;
    const rearArea = [0.27, 0.49, 0.8][p.wing] * (0.33 + v.angle / 10.5);
    const dragArea =
      area + 0.082 * frontArea + 0.112 * rearArea + 0.0013 * (v.duct - 60) + ride * 0.77 + v.trackWidth * 0.0009;
    const spring = [1, 1.23, 0.79][p.spring];
    const travel = clamp(0.122 + ride * 0.69 + [0, -0.012, 0.036][p.spring], 0.073, 0.208);
    return {
      build,
      model,
      toy,
      peak,
      power,
      mass,
      max,
      grip,
      response,
      dragArea,
      frontArea,
      rearArea,
      ride,
      travel,
      wheelMass,
      wheelbase,
      pressure,
      rpmPerSpeed,
      rack: ([1, 1.106, 1.055][p.rack] * 15) / v.ratio,
      scrub: Math.abs(v.toeF) + Math.abs(v.toeR),
      rolling: 0.147 * (32 / v.psiF + 31 / v.psiR) * 0.5 * [1, 1.044, 1.17][p.tire],
      redline: v.limit,
      shift: ([0.134, 0.077, 0.038][p.clutch] * 100) / v.bite,
      resistance: [1, 1.125, 0.68][p.frame],
      boost: ([1, 0.92, 1.24][p.nitro] * v.flow) / 100,
      burn: ([25, 17.9, 32][p.nitro] * v.flow) / 100,
      stiffness: [v.springF * 1000 * spring, v.springR * 1000 * spring],
      compression: v.compression * [1, 1.27, 1.68][p.damper] * 1000,
      rebound: v.rebound * [1, 1.27, 1.68][p.damper] * 1000,
      barF: v.barF * [1, 1.23, 1.51][p.bar],
      barR: v.barR * [1, 1.23, 1.51][p.bar],
      brake: ([19.6, 22.9, 26.2][p.brake] * v.brakeForce) / 100,
      cooling: [1, 1.4, 1.9][p.cooling] * (0.57 + v.duct * 0.00716),
      lock: (v.lock / 100) * [0.5, 0.89, 1.17][p.diff],
      coast: (v.coast / 100) * [0.5, 0.89, 1.17][p.diff],
    };
  }
  // Four independent sprung corners. Integrate in a reference frame following
  // the smooth grade; the road displacement drives the hubs, not the body.
  function suspension() {
    return {
      corners: Array.from({ length: 4 }, () => ({ y: 0, velocity: 0, wheel: 0, compression: 0 })),
      heave: 0,
      pitch: 0,
      roll: 0,
      contact: 1,
      body: 0,
      wheels: [0, 0, 0, 0],
      air: false,
    };
  }
  function rideStep(s, t, track, car, dt, accel = 0) {
    const z = car.z,
      span = t.wheelbase,
      air = track.airborne(z),
      half = span * 0.5;
    const road = track.bump(z),
      front = track.bump(z + half),
      rear = track.bump(z - half),
      rawSlope = (track.bump(z + 1) - track.bump(z - 1)) * 0.5;
    const rollForce = clamp((track.curve(z) * 0.86 + car.steer * 0.52) * (car.v / 64) ** 2, -1.4, 1.4);
    let loss = 0;
    for (let i = 0; i < 4; i++) {
      const axle = i >> 1,
        sign = i % 2 ? 1 : -1,
        c = s.corners[i],
        k = t.stiffness[axle],
        m = t.mass * (axle ? 0.235 : 0.265);
      const surface = (axle ? rear : front) * (1 + sign * 0.05) + sign * (front - rear) * 0.1;
      c.wheel += (surface - c.wheel) * (1 - Math.exp((-dt * 155 * 22) / t.wheelMass));
      const anti = axle ? t.barR : t.barF;
      const transfer =
        (sign * rollForce * 2330) / (1 + anti * 0.048) + (axle ? -1 : 1) * clamp(accel, -26, 25) * 42;
      if (s.air && !air) c.velocity -= clamp(car.v * 0.039, 0.38, 3.8);
      const damping = c.velocity > 0 ? t.rebound : t.compression;
      const displacement = c.wheel - c.y;
      c.velocity += ((k * displacement - damping * c.velocity + transfer) / m) * dt;
      c.y += c.velocity * dt;
      let delta = c.wheel - c.y;
      const excess = Math.max(0, Math.abs(delta) - t.travel);
      if (excess) {
        delta = clamp(delta, -t.travel, t.travel);
        c.y = c.wheel - delta;
        c.velocity *= 0.59;
      }
      c.compression = delta;
      s.wheels[i] = c.wheel - road - (axle ? -half : half) * rawSlope;
      loss += (Math.abs(c.velocity) * 0.029 * t.wheelMass) / 22 + excess * 3.4 + Math.abs(delta) * 0.122;
    }
    const [fl, fr, rl, rr] = s.corners.map((c) => c.y);
    s.body = (fl + fr + rl + rr) * 0.25;
    s.heave = s.body - road;
    s.pitch = (fl + fr - rl - rr) / (span * 2) - rawSlope;
    s.roll = (fr + rr - fl - rl) / (3.56 + t.build.values.trackWidth * 0.004);
    s.air = air;
    s.contact = air ? 0 : clamp(1 - loss * 0.25, 0.57, 1);
    return s;
  }
  function surface(t, track, speed, contact = 1, damage = 0, missing = 0) {
    const { parts: p, values: v } = t.build;
    const wet = track.id === 2,
      ice = track.id === 4;
    const mu = (ice ? [0.873, 0.757, 1.078] : wet ? [0.939, 0.855, 1.065] : [1, 1.124, 0.958])[p.tire];
    const ideal = ice ? 27 : wet ? 29 : 32;
    const patch = p.tire === 2 ? 1 - (1 - contact) * 0.56 : contact;
    const compound = t.grip * mu * patch * (1 - damage) * (1 + v.trackWidth * 0.00096);
    const frontPatch = 1 - 0.012 * (v.camberF + 1.6) ** 2;
    const rearPatch = 1 - 0.013 * (v.camberR + 1.2) ** 2;
    const dynamic = (0.6125 * speed * speed) / (9.81 * t.mass);
    const front =
      frontPatch *
      compound *
      (1 - 0.00129 * (v.psiF - ideal) ** 2) *
      (1 + dynamic * (missing & 1 ? 0 : t.frontArea));
    const rear =
      rearPatch *
      compound *
      (1 - 0.00129 * (v.psiR - ideal + 1) ** 2) *
      (1 + dynamic * (missing & 2 ? 0 : t.rearArea));
    return { front, rear, grip: (front + rear) * 0.5 };
  }
  function driveState() {
    return { rpm: 1000, gear: 1, shift: 0, heat: 0, spool: 0 };
  }
  function driveStep(p, t, dt, gas, boosting, grip, loss) {
    const { parts: b, values: v } = t.build;
    const [engine, turbo] = loss;
    const r = t.rpmPerSpeed;
    p.shift = Math.max(0, p.shift - dt);
    if (!p.shift && p.gear < 6 && p.v * r[p.gear - 1] > t.redline * 0.966) {
      p.gear++;
      p.shift = t.shift;
    } else if (!p.shift && p.gear > 1 && p.v * r[p.gear - 2] < t.redline * 0.83) {
      p.gear--;
      p.shift = t.shift * 0.62;
    }
    p.rpm = clamp(p.v * r[p.gear - 1], gas ? 2750 : 950, t.redline);
    const rev = p.rpm / t.redline;
    p.spool +=
      ((gas ? clamp((rev - 0.19) * 1.72, 0, 1) : 0) - p.spool) * (1 - Math.exp(-dt * [7, 4.2, 2.6][b.boost]));
    p.heat = clamp(
      p.heat +
        dt *
          ((gas ? 0.044 + 0.067 * t.pressure * p.spool : 0) +
            (boosting ? 0.065 : 0) -
            (0.024 + 0.075 * p.heat + 0.00037 * p.v) * t.cooling),
      0,
      1.5
    );
    const available =
      t.power * (1 + (t.pressure * p.spool - 0.85) * 0.193) * (1 - 0.4 * clamp(p.heat - 0.86, 0, 0.64));
    const ratio = r[p.gear - 1];
    // Motor torque comes off the power curve and is capped by available kW.
    const torqueCurve =
      ((available * 1000) / ((t.redline * 0.855 * Math.PI) / 30)) *
      (1.01 - 0.42 * (rev - 0.72) ** 2) *
      [1, 1.058, 0.953 + 0.07 * rev][b.engine];
    const torque = Math.min(torqueCurve, (available * 1000) / ((p.rpm * Math.PI) / 30));
    const drive = ((torque * ratio * Math.PI) / 30) * [0.927, 0.874, 0.946][b.drive] * (1 - engine);
    const traction = 13.95 * grip * [1, 1.13, 0.92][b.drive] * (1 + 0.076 * t.lock);
    const slipLoss =
      clamp((v.bite - 100) / 35, 0, 1) *
      clamp((1.08 - grip) * 3, 0, 1) *
      (p.shift ? 0.36 : p.gear === 1 ? 0.09 : 0);
    const shiftLoss = p.shift ? clamp(1.2 - (p.shift / t.shift) * 1.21, 0.03, 1) : 1;
    const thrust = Math.min(drive / (t.mass + t.wheelMass * 2.1), traction * (1 - slipLoss)) * shiftLoss;
    const drag = (0.6125 * t.dragArea * p.v ** 2) / t.mass + t.rolling + t.scrub * 0.13;
    let a = (gas ? thrust : -6.2) - drag;
    if (boosting) a += 15 * t.boost * (1 - turbo);
    if (p.brake) {
      const balance = 1 - Math.abs(v.bias - 60) * 0.012 - 0.006 * (v.camberF ** 2 + v.camberR ** 2);
      a = -Math.min(t.brake, 24 * grip) * balance - drag;
    }
    return a;
  }
  function handling(t, car, grip, gas) {
    const { drive } = t.build.parts,
      locked = gas ? t.lock : t.coast;
    const v = t.build.values;
    const balance = (t.barR - t.barF + 5) * 0.0026;
    const alignment = 1 - v.toeF * 0.085 + (v.caster - 6) * 0.008 - t.scrub * 0.015;
    const ratio =
      t.rack * (drive === 1 ? 0.997 : 1) * (t.build.parts.rack === 2 ? 1.071 - 0.115 * clamp(car.v / 92, 0, 1) : 1);
    const brakeTurn = car.brake ? 1 - (v.bias - 55) * 0.003 : 1;
    const turn =
      t.response *
      brakeTurn *
      alignment *
      Math.pow(ratio, 0.39) *
      (1 + balance - t.ride * 0.39) *
      Math.sqrt(grip.front / Math.max(0.4, grip.rear)) *
      [1, 0.975, gas ? 0.927 : 0.995][drive] *
      (1 - 0.074 * locked);
    const slip = clamp(1.02 / grip.rear, 0.77, 1.35) * [1, 0.84, 0.74][drive] * (1 + 0.17 * locked);
    return { turn, slip, settle: (1 + locked * 0.27 + v.toeR * 0.27 + (v.caster - 6) * 0.038) * grip.grip };
  }
  // No independent cosmetic stat bars: run the exact same drivetrain on a flat
  // test straight. Neither nitro nor opponents contribute to the benchmark.
  function bench(t, track) {
    const p = { ...driveState(), v: 0, brake: false };
    let distance = 0,
      sprint = null;
    const dt = 1 / 120,
      loss = [0, 0];
    for (let i = 0; i < 3600; i++) {
      const a = driveStep(p, t, dt, true, false, surface(t, track, p.v).grip, loss);
      p.v = Math.min(t.max, p.v + dt * a);
      if (sprint === null && p.v >= 100 / 3.6) sprint = (i + 1) * dt;
    }
    const speed = p.v * 3.6;
    p.v = 100 / 3.6;
    p.brake = true;
    for (let i = 0; i < 600 && p.v > 0; i++) {
      const a = driveStep(p, t, dt, false, false, surface(t, track, p.v).grip, loss);
      const next = Math.max(0, p.v + a * dt);
      distance += 0.5 * (next + p.v) * dt;
      p.v = next;
    }
    return { speed, sprint, distance, grip: surface(t, track, 160 / 3.6).grip * 1.23, power: t.peak, mass: t.mass };
  }
  return {
    groups,
    items,
    catalog,
    knobs,
    normalize,
    key,
    selected,
    migrate,
    setup,
    suspension,
    rideStep,
    surface,
    handling,
    driveStep,
    driveState,
    bench,
  };
})();
if (typeof module !== 'undefined') module.exports = Engineering;
