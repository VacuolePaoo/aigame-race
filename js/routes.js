// An itinerary is authored in metres, degrees turned (right is positive), metres climbed,
// then a special surface/stunt. Distance is shared by physics, mesh sweep, AI and pace notes.
const Courses = (() => {
  const specs = [
    {
      name: '落日海湾',
      en: 'SUNSET BAY',
      desc: '跨海大桥 · 灯塔半岛',
      level: 1,
      sections: [
        [0, '棕榈游艇会'],
        [690, '白帆海港'],
        [1340, '金门海峡'],
        [2110, '岬角灯塔'],
        [2860, '滨海新城'],
        [3560, '日落嘉年华'],
      ],
      road: [
        [276, 0, 1],
        [310, 53, 9],
        [186, -36, -6],
        [265, 0, 2],
        [220, -64, 9],
        [144, 32, 5],
        [640, 0, 10],
        [223, 76, -13],
        [155, 0, 2, 'rough'],
        [220, -96, 15],
        [135, 24, -3],
        [272, 65, -19],
        [169, -51, 4],
        [235, 0, -9],
        [225, -67, 3],
        [162, 53, 1],
        [235, 0, 0],
      ],
    },
    {
      name: '青岚山道',
      en: 'MISTY RIDGE',
      desc: '竹海村落 · 九曲盘山',
      level: 3,
      sections: [
        [0, '茶园集市'],
        [650, '千本鸟居'],
        [1200, '枫林回头弯'],
        [1890, '双瀑谷'],
        [2650, '云海栈道'],
        [3420, '山巅古寺'],
      ],
      road: [
        [208, 0, 4],
        [182, -58, 18],
        [146, 43, 8],
        [212, 37, 17],
        [196, -88, 15],
        [242, 157, 17],
        [250, -10, 27, 'rough'],
        [242, -162, 22],
        [162, 15, 14],
        [195, 54, -8],
        [162, -73, 11],
        [173, 0, 21],
        [202, 118, 8],
        [211, -49, -4],
        [192, -111, 19],
        [158, 38, -5],
        [224, 106, 21],
        [173, -74, 6],
        [180, 33, 3],
        [280, 0, 4],
      ],
    },
    {
      name: '霓虹港区',
      en: 'NEON HARBOR',
      desc: '雨夜高架 · 光廊立交',
      level: 2,
      sections: [
        [0, '霓虹商业街'],
        [701, '蓝移光廊'],
        [1140, '东港货场'],
        [2040, '天街高架'],
        [2870, '环形立交'],
        [3660, '星夜中央站'],
      ],
      road: [
        [266, 0, 0],
        [188, -41, -3],
        [144, 54, 5],
        [230, -21, 11],
        [266, 0, -13],
        [238, 72, 0],
        [152, -58, 3],
        [348, 0, 1, 'rough'],
        [177, -72, 2],
        [284, 43, 30],
        [233, 13, 9],
        [222, -68, -9],
        [118, 13, 5],
        [604, 360, 58, 'spiral'],
        [205, -71, -21],
        [190, 57, -10],
        [181, -49, -9],
        [298, 0, -5],
      ],
    },
    {
      name: '赤岩裂谷',
      en: 'RED MESA',
      desc: '荒漠风电场 · 峡谷飞坡',
      level: 2,
      sections: [
        [0, '公路驿站'],
        [648, '风电荒原'],
        [1440, '赤岩拱门'],
        [2170, '峡谷矿场'],
        [2900, '化石河床'],
        [3620, '日蚀天文台'],
      ],
      road: [
        [245, 0, 3],
        [177, 39, 5, 'rough'],
        [133, -51, 4],
        [227, 20, 18],
        [82, 0, 0, 'jump'],
        [191, 0, -12],
        [226, 73, -23],
        [237, -107, -11],
        [233, 24, 6, 'rough'],
        [148, 52, 6],
        [142, -64, -3],
        [238, -43, 4],
        [182, 0, 24],
        [104, 0, 0, 'jump'],
        [214, 58, -21],
        [174, -23, -2],
        [214, -74, 6],
        [139, 64, 15],
        [199, 42, 22],
        [173, -36, -2],
        [279, 0, 0],
      ],
    },
    {
      name: '极光冰原',
      en: 'AURORA PASS',
      desc: '冰川隧道 · 雪岭速降',
      level: 3,
      sections: [
        [0, '高山滑雪场'],
        [685, '冰封缆车站'],
        [1320, '蓝冰洞'],
        [2020, '极地科考站'],
        [2790, '冰湖速降'],
        [3500, '北岸渔村'],
      ],
      road: [
        [223, 0, 5],
        [167, 44, 18],
        [161, -76, 17],
        [180, 36, 20],
        [207, -32, 15],
        [224, 115, 6],
        [150, -55, -18],
        [314, 0, -22],
        [176, -58, 0],
        [161, 67, 7],
        [271, -114, -30],
        [176, 64, -8],
        [195, 0, -10, 'rough'],
        [178, 55, 3],
        [195, -84, -27],
        [241, 79, -19],
        [165, -11, -4],
        [223, -68, -7],
        [217, 54, 10],
        [273, 0, 4],
      ],
    },
    {
      name: '风火轮工坊',
      en: 'TURBO WORKS',
      desc: '玩具热杆 · 垂直回环与翻滚',
      level: 3,
      toy: true,
      sections: [
        [0, '弹射工作台'],
        [465, '重力回环'],
        [1080, '积木城'],
        [1590, '螺旋天梯'],
        [2450, '火圈飞台'],
        [3060, '空中翻滚'],
        [3800, '冠军陈列架'],
      ],
      road: [
        [280, 0, 8],
        [185, 40, 14],
        [458, 0, 0, 'loop'],
        [214, 0, -14],
        [202, -76, 3],
        [239, 29, 25],
        [579, 360, 80, 'spiral'],
        [242, -98, -28],
        [126, 0, 6],
        [132, 0, 0, 'jump'],
        [223, 54, -31],
        [188, -19, -13],
        [360, 0, 0, 'roll'],
        [149, 0, -7],
        [207, -85, -14],
        [190, 72, 5],
        [275, 0, 0],
      ],
    },
  ];
  const pi = Math.PI,
    rad = pi / 180,
    clamp = (x) => Math.max(0, Math.min(1, x)),
    smooth = (t) => t * t * (3 - 2 * t);
  // Integral of a cosine-eased curvature profile. C2 continuity at bend boundaries.
  function ease(t, w) {
    if (t < w) return ((t - (Math.sin((pi * t) / w) * w) / pi) * 0.5) / (1 - w);
    if (t > 1 - w) return 1 - ease(1 - t, w);
    return (t - w * 0.5) / (1 - w);
  }
  const tags = { rough: '颠簸路面', jump: '飞跃', loop: '垂直回环', roll: '桶式翻滚', spiral: '螺旋上升' };
  function build(spec, id) {
    const t = { ...spec, id, notes: [], legs: [], pads: [], points: [], length: 0 };
    for (const [len, deg, rise, kind] of spec.road) {
      const start = t.length,
        end = start + len;
      const leg = { start, end, len, deg, rise, kind };
      t.legs.push(leg);
      t.length = end;
      const turn = deg > 0 ? '右' : '左';
      if (kind || deg || Math.abs(rise) >= 15) {
        const label =
          tags[kind] ??
          (!deg
            ? rise > 0
              ? '陡坡'
              : '下坡'
            : turn +
              (Math.abs(deg) >= 130
                ? '回头弯'
                : Math.abs(deg) / len > 0.34
                  ? '急弯'
                  : Math.abs(deg) / len > 0.2
                    ? '中弯'
                    : '缓弯'));
        t.notes.push({
          ...leg,
          label,
          icon:
            kind ||
            (!deg
              ? rise > 0
                ? 'up'
                : 'down'
              : Math.abs(deg) >= 130
                ? 'hairpin'
                : Math.abs(deg) / len > 0.34
                  ? 'sharp'
                  : 'bend'),
        });
      }
    }
    t.notes.push({ start: t.length, end: t.length, label: '终点', icon: 'finish', deg: 0 });
    const path = [];
    let x = 0,
      y = 0,
      z = 0,
      yaw = 0,
      loops = 0,
      rolls = 0;
    for (const leg of t.legs) {
      const { start, len, deg, rise, kind } = leg,
        w = Math.min(0.245, 48 / len),
        a = deg * rad;
      const loop = kind === 'loop',
        barrel = kind === 'roll',
        rough = kind === 'rough';
      const strength = Math.min(1.16, Math.sqrt(Math.abs(a) / (len * (1 - w) * 0.009))) * Math.sign(a);
      for (let i = 0; i < len; i++) {
        const u = i / len,
          g = ease(u, w),
          easeIn = clamp(Math.min(u, 1 - u) / w),
          curve = strength * (0.5 - 0.5 * Math.cos(pi * easeIn));
        const theta = yaw + a * g;
        const heave = rough ? Math.sin(i * 0.222) * 0.21 + Math.sin(i * 0.48) * 0.035 : Math.sin(i * 0.044) * 0.54;
        const elevation = loop || barrel ? 0 : rise * smooth(u) + Math.sin(pi * u) ** 2 * heave;
        const ax = loop ? Math.sin(pi * 2 * ease(u, 0.07)) : 0;
        const pitch = loops + (loop ? pi * 2 * ease(u, 0.07) : 0);
        const bank = rolls + curve * (t.toy ? 0.52 : id === 1 ? 0.17 : 0.112) + (barrel ? 2 * pi * smooth(u) : 0);
        const lateral = loop ? Math.sin(pi * u) ** 2 * 0.19 : 0;
        path.push({
          x,
          y: y + elevation,
          z,
          bank,
          curve,
          kind,
          dir: theta,
          pitch,
          bump: rough ? Math.sin(pi * u) ** 2 * heave : 0,
        });
        const k = Math.cos(pitch) * Math.sqrt(1 - lateral * lateral);
        x += Math.sin(theta) * k + Math.cos(theta) * lateral;
        z -= Math.cos(theta) * k - Math.sin(theta) * lateral;
        if (loop) y += ax * Math.sqrt(1 - lateral * lateral);
      }
      yaw += a;
      y += rise;
      if (loop) loops += 2 * pi;
      if (barrel) rolls += 2 * pi;
      if (kind === 'jump' || loop) t.pads.push({ z: start - 46, x: 0, wide: true });
    }
    // Extend the straight beyond the line for tracking shots and braking distance.
    for (let i = 0; i <= 260; i++)
      path.push({
        x: x + i * Math.sin(yaw),
        y,
        z: z - i * Math.cos(yaw),
        dir: yaw,
        bank: rolls,
        pitch: loops,
        curve: 0,
      });
    for (let i = 0; i < path.length; i++) {
      const p = path[i],
        a = path[Math.max(0, i - 1)],
        b = path[Math.min(path.length - 1, i + 1)];
      const dx = b.x - a.x,
        dy = b.y - a.y,
        dz = b.z - a.z,
        forward = dx * Math.sin(p.dir) - dz * Math.cos(p.dir);
      const pitch = Math.atan2(dy, forward);
      p.pitch = pitch + Math.round((p.pitch - pitch) / (pi * 2)) * 2 * pi;
      if (i % 8 === 0 && i <= t.length) t.points.push([p.x, p.z]);
    }
    t.frame = (dist, out = {}) => {
      const d = Math.max(0, Math.min(path.length - 1.001, dist)),
        j = Math.floor(d),
        a = path[j],
        b = path[j + 1],
        u = d - j;
      out.x = a.x + (b.x - a.x) * u;
      out.y = a.y + (b.y - a.y) * u;
      out.z = dist < 0 ? -dist : a.z + (b.z - a.z) * u;
      out.pitch = a.pitch + (b.pitch - a.pitch) * u;
      out.dir = a.dir + (b.dir - a.dir) * u;
      out.bank = a.bank + (b.bank - a.bank) * u;
      out.kind = a.kind;
      return out;
    };
    t.curve = (d) => path[Math.max(0, Math.floor(d))]?.curve || 0;
    // Linear interpolation matches the profile sampled by the road ribbon.
    t.bump = (d) => {
      const i = Math.floor(d);
      return (path[i]?.bump || 0) * (1 - d + i) + (path[i + 1]?.bump || 0) * (d - i);
    };
    t.height = (d) => path[Math.max(0, Math.floor(d))]?.y ?? y;
    t.section = (d) => t.sections.findLast((a) => d >= a[0]) || t.sections[0];
    // Keep the special instruction visible during long stunts. Switch early
    // enough to prepare for the next turn, not at the instant of landing.
    t.noteAt = (d) =>
      t.notes.find((n, i) => {
        if (n.icon === 'finish') return true;
        const release = n.kind
          ? Math.max(n.start + 20, Math.min(n.end, t.notes[i + 1].start - 118))
          : n.start + Math.min(32, n.len * 0.25);
        return d < release;
      });
    t.jump = (d) => {
      for (const leg of t.legs)
        if (leg.kind === 'jump' && d >= leg.start && d <= leg.end)
          return ((4 * (d - leg.start) * (leg.end - d)) / (leg.len * leg.len)) * (leg.len * 0.08);
      return 0;
    };
    // The 3D road mesh and the contact model must agree on the two ramp lips.
    t.airborne = (d) => t.jump(d) > 4.35;
    for (let d = 194, i = 0; d < t.length - 130; i++, d += 362 + 71 * ((i + id) % 3)) {
      if (!t.pads.some((p) => Math.abs(d - p.z) < 162))
        t.pads.push({ z: d, x: [0.63, -0.66, 0, -0.64, 0.62, 0][(i + id) % 6] });
    }
    t.pads.sort((a, b) => a.z - b.z);
    return t;
  }
  return specs.map(build);
})();
if (typeof module !== 'undefined') module.exports = Courses;
