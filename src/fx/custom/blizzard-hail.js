// 落雹重冰锥：暴风雪高频冰锥 / 落雹棱冠满冰必暴重冰雹。
// 俯视 3/4 视角：微斜多面体巨冰锥疾砸而下 → 冷白星爆与中心冰刺簇迸起 → 贴地冰环碎开与多面冰块高抛弹散。
import { Rng, TAU, WHITE, band, clamp, ease, fit, flare, seg, sparkle } from "../../core/index.js";

const DURATION = 0.48;
const IMPACT = 0.13;

export const meta = {
  name: "落雹重冰锥",
  desc: "暴风雪必暴重冰雹：微斜像素多面体冰锥高速破空砸地，冷白闪击后迸起冰刺簇、贴地锐环与弹散冰块。",
  tags: ["ice", "blizzard", "hail", "icicle", "impact", "one-shot", "top-down", "custom"],
  size: [80, 96],
  origin: [40, 74],
  duration: DURATION,
  loop: false,
  fps: 30,
  bg: "dark",
  options: {
    palette: ["#262b44", "#124e89", "#0099db", "#2ce8f5", "#c0cbdc", "#ffffff"],
    seed: 23,
  },
};

/** 绘制一根锋利多面体像素冰锥（尖端在 (tipX, tipY)） */
function drawHailCone(p, C, tipX, tipY, len, halfW, whiteFlash) {
  const tilt = 0.18;
  const topX = tipX + len * tilt;
  const topY = tipY - len;
  const midX = tipX + len * tilt * 0.6;
  const midY = tipY - len * 0.6;
  const left = [midX - halfW, midY];
  const right = [midX + halfW, midY + 1];
  const crown = [topX, topY];
  const tip = [tipX, tipY];
  const ridge = [midX - halfW * 0.22, midY + 1.4];

  if (whiteFlash) {
    p.poly([tip, left, crown, right], WHITE);
    return;
  }

  p.poly([
    [tip[0], tip[1] + 1],
    [left[0] - 1, left[1]],
    [crown[0], crown[1] - 1],
    [right[0] + 1, right[1]],
  ], C[0]);

  p.poly([tip, left, ridge], C[4]);
  p.poly([left, crown, ridge], C[5]);
  p.poly([tip, ridge, right], C[2]);
  p.poly([ridge, crown, right], C[3]);

  p.line(crown[0], crown[1] + 1, tip[0], tip[1], C[5]);
  p.line(left[0], left[1], tip[0], tip[1], C[3]);
  p.px(tip[0], tip[1], WHITE);
  p.px(tip[0], tip[1] - 1, WHITE);
}

/** 撞击瞬间从地面向上迸起的立体小冰刺 */
function drawImpactSpike(p, C, bx, by, lean, h, w, alpha, hot) {
  if (h < 2 || alpha <= 0.05) return;
  const tip = [bx + lean * h, by - h];
  const left = [bx - w, by];
  const right = [bx + w, by];
  const mid = [bx + lean * h * 0.25, by + 0.5];
  p.poly([tip, left, mid], hot ? WHITE : C[4], alpha);
  p.poly([tip, mid, right], C[2], alpha);
  p.line(tip[0], tip[1], mid[0], mid[1], WHITE, alpha * 0.9);
}

export function create(o) {
  const C = fit(o.palette, 6);
  const rng = new Rng(o.seed);

  // 撞击崩飞的 18 枚双面冰块（尺寸更饱满，避免空心圆圈感）
  const shards = [];
  for (let i = 0; i < 18; i++) {
    const big = i % 3 === 0;
    const angle = (i / 18) * TAU + rng.range(-0.2, 0.2);
    shards.push({
      angle,
      reach: rng.range(10, big ? 30 : 23),
      lift: rng.range(10, big ? 24 : 15),
      size: big ? rng.range(3.8, 5.4) : rng.range(1.8, 3.0),
      spin: rng.range(-4.0, 4.0),
      life: rng.range(0.2, 0.32),
      glint: rng.range(0.12, 0.4),
    });
  }

  // 中心 5 根冲天短冰刺簇
  const spikes = [
    { x: 0, y: -1, lean: -0.05, h: 15, w: 2.8 },
    { x: -5, y: 1, lean: -0.45, h: 11, w: 2.2 },
    { x: 5, y: 1, lean: 0.45, h: 12, w: 2.3 },
    { x: -3, y: -3, lean: -0.25, h: 9, w: 1.8 },
    { x: 4, y: -2, lean: 0.3, h: 8, w: 1.8 },
  ];

  let t = 0;
  return {
    update(dt) {
      t += dt;
    },
    draw(p) {
      if (t >= DURATION) return;

      // 阶段 1（0 ~ 0.15s）：第 0 帧即出现地面冰十字与微斜下砸巨冰锥
      if (t < IMPACT + 0.025) {
        const kFall = clamp(t / IMPACT);
        const dropK = ease.inQuad(kFall);

        // 地面冰影与冷蓝落点十字
        const shadowR = 4 + 7 * kFall;
        p.ellipse(0, 0, shadowR, shadowR * 0.48, C[0], 0.55 * (0.4 + 0.6 * kFall));
        const cross = 7 * (1 - kFall * 0.35);
        p.line(-cross, 0, cross, 0, C[3], 0.8);
        p.line(0, -cross * 0.5, 0, cross * 0.5, C[3], 0.8);

        // 冰锥从 y = -46 高速猛扎至 y = 0
        const tipY = -46 * (1 - dropK);
        const tipX = 8.5 * (1 - dropK);
        const flash = t >= IMPACT - 0.02;

        // 破空细风线
        if (kFall > 0.15 && t < IMPACT) {
          const streakLen = 14 + 20 * kFall;
          p.line(tipX - 3, tipY - 8, tipX - 3 + streakLen * 0.18, tipY - 8 - streakLen,
            (u) => (u < 0.4 ? C[4] : C[2]), (u) => (1 - u) * 0.85);
          p.line(tipX + 4, tipY - 12, tipX + 4 + streakLen * 0.18, tipY - 12 - streakLen,
            (u) => (u < 0.35 ? C[5] : C[3]), (u) => (1 - u) * 0.75);
        }

        drawHailCone(p, C, tipX, tipY, 24, 5.2, flash);
        p.glow(tipX + 2, tipY - 10, 12, C[3], 0.25);
      }

      // 阶段 2（IMPACT ~ DURATION）：冷白棱爆 + 中心冰刺簇 + 迅速碎开的冰环 + 高抛冰块
      if (t >= IMPACT) {
        const dt = t - IMPACT;

        // 2 帧锐利冷白星闪（菱形爆心，不画糊白圆）
        if (dt < 0.1) {
          const f = 1 - dt / 0.1;
          if (dt < 0.045) {
            p.poly([[-12 * f, 0], [0, -7 * f], [12 * f, 0], [0, 7 * f]], WHITE, 0.95);
          }
          flare(p, 0, -2, 19 * f, f, C);
          sparkle(p, 0, -3, 12 * ease.outBack(clamp(dt / 0.03)) * f, WHITE, C[3], 0.65 * f);
          p.glow(0, -2, 20, C[3], 0.38 * f);
        }

        // 贴地锐利冰环：0.18s 内快速扩开碎散，不滞留空心圆
        const ringT = seg(dt, 0, 0.19);
        if (ringT < 1) {
          const rEdge = 5 + 26 * ease.outCubic(ringT);
          const ringAlpha = 1 - ease.inQuad(ringT);
          band(p, 0, 0, rEdge, 0.56, 1.5 + 2.5 * (1 - ringT), ringAlpha, C,
            (a) => Math.cos(a * 7 + 0.5) < 0.15 + 0.85 * ringAlpha, dt < 0.045);
        }

        // 中心 5 根立体小冰刺簇瞬间迸起后快速收落，填满打击核心视觉重量
        if (dt < 0.18) {
          const pop = ease.outBack(clamp(dt / 0.045));
          const sink = 1 - clamp((dt - 0.08) / 0.1);
          const hot = dt < 0.04;
          for (const sp of spikes) {
            drawImpactSpike(p, C, sp.x, sp.y, sp.lean, sp.h * pop * sink, sp.w * sink, sink, hot);
          }
        }

        // 18 枚双面冰块高抛弹散
        for (const s of shards) {
          if (dt >= s.life) continue;
          const u = dt / s.life;
          const dist = 2 + s.reach * ease.outCubic(u);
          const x = Math.cos(s.angle) * dist;
          const y = Math.sin(s.angle) * dist * 0.58 - Math.sin(u * Math.PI) * s.lift;
          const alpha = 1 - clamp((u - 0.52) / 0.48);
          const size = s.size * (1 - u * 0.42);
          const glint = Math.abs(u - s.glint) < 0.08;

          if (size < 1.9) {
            p.dot(x, y, glint ? WHITE : C[3], alpha);
            continue;
          }

          const rot = s.angle + s.spin * u;
          const dx = Math.cos(rot) * size, dy = Math.sin(rot) * size;
          const tip = [x + dx, y + dy];
          const back = [x - dx * 0.6, y - dy * 0.6];
          const sideA = [x - dy * 0.48, y + dx * 0.48];
          const sideB = [x + dy * 0.48, y - dx * 0.48];
          p.poly([tip, sideA, back], glint ? WHITE : C[4], alpha);
          p.poly([tip, sideB, back], C[2], alpha);
          p.dot(tip[0], tip[1], WHITE, alpha * 0.9);
        }
      }
    },
  };
}
