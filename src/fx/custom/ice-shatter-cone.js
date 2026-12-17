// 满层碎冰（扇形穿透冰屑爆发）：满 3 层冰霜受暴击时，
// 原点冷白八角棱爆，朝右侧 ±28° 扇形疾射出 5 枚锋利穿透冰刃与碎冰星闪（directional，向右）。
import { Rng, WHITE, clamp, ease, fit, flare, seg, sparkle } from "../../core/index.js";

const DURATION = 0.38;

export const meta = {
  name: "满层碎冰扇形爆发",
  desc: "满层冰霜暴击碎裂：命中点锋利八角冰晶棱爆，朝右侧扇形疾射 5 枚长尾穿透冰刃与清脆碎晶。",
  tags: ["ice", "shatter", "cone", "crit", "directional", "one-shot", "top-down", "custom"],
  size: [112, 88],
  origin: [22, 44],
  duration: DURATION,
  loop: false,
  fps: 30,
  bg: "dark",
  options: {
    palette: ["#262b44", "#124e89", "#0099db", "#2ce8f5", "#c0cbdc", "#ffffff"],
    seed: 37,
  },
};

/** 绘制一枚锋利棱形飞射冰刃（含亮暗双切面、1px 暗边与白→青蓝长尾刺） */
function drawIceShardBlade(p, C, x, y, angle, len, halfW, tailLen, alpha, hot) {
  const cos = Math.cos(angle), sin = Math.sin(angle);
  const tip = [x + cos * len * 0.64, y + sin * len * 0.64];
  const back = [x - cos * len * 0.46, y - sin * len * 0.46];
  const left = [x - sin * halfW, y + cos * halfW];
  const right = [x + sin * halfW, y - cos * halfW];

  // 锐利双层穿刺尾迹
  if (tailLen > 1) {
    const tEnd = [back[0] - cos * tailLen, back[1] - sin * tailLen];
    p.line(back[0], back[1], tEnd[0], tEnd[1],
      (u) => (u < 0.25 ? C[5] : u < 0.6 ? C[3] : C[2]),
      (u) => (1 - u) * alpha * 0.9);
    // 尾迹细侧边
    const tMid = [back[0] - cos * tailLen * 0.45, back[1] - sin * tailLen * 0.45];
    p.line(back[0] - sin * 1.1, back[1] + cos * 1.1, tMid[0], tMid[1], C[2], alpha * 0.55);
  }

  p.line(tip[0], tip[1], right[0] + sin * 0.8, right[1] - cos * 0.8, C[0], alpha * 0.85);
  p.line(back[0], back[1], right[0] + sin * 0.8, right[1] - cos * 0.8, C[0], alpha * 0.85);

  p.poly([tip, left, back], hot ? WHITE : C[4], alpha);
  p.poly([tip, right, back], C[2], alpha);
  p.line(tip[0], tip[1], back[0], back[1], hot ? WHITE : C[5], alpha);
  p.dot(tip[0], tip[1], WHITE, alpha);
}

/** 锐利菱形八角冰爆核心（替代圆球，强化“冰晶脆裂”第一帧辨识度） */
function drawCrystalStarBurst(p, C, r, alpha) {
  // 主十字长菱形
  p.poly([[r * 1.35, 0], [0, -r * 0.42], [-r * 0.9, 0], [0, r * 0.42]], WHITE, alpha);
  p.poly([[0, -r * 1.1], [r * 0.36, 0], [0, r * 1.1], [-r * 0.36, 0]], WHITE, alpha);
  // 斜向冰蓝短芒
  const d = r * 0.72;
  p.line(-d, -d, d, d, C[3], alpha * 0.9);
  p.line(-d, d, d, -d, C[3], alpha * 0.9);
}

export function create(o) {
  const C = fit(o.palette, 6);
  const rng = new Rng(o.seed);

  // 5 枚穿透冰刃（错开速度与延迟，中心最前最利，两侧错落展开）
  const bladeSpecs = [
    { angle: 0, reach: 78, len: 16, halfW: 3.3, delay: 0.008, life: 0.31 },
    { angle: -0.23, reach: 69, len: 13.5, halfW: 2.7, delay: 0.022, life: 0.29 },
    { angle: 0.25, reach: 65, len: 13.0, halfW: 2.6, delay: 0.032, life: 0.28 },
    { angle: -0.49, reach: 57, len: 10.8, halfW: 2.2, delay: 0.042, life: 0.26 },
    { angle: 0.48, reach: 54, len: 10.5, halfW: 2.1, delay: 0.05, life: 0.25 },
  ];
  const blades = bladeSpecs.map((b) => ({
    ...b,
    angle: b.angle + rng.range(-0.025, 0.025),
  }));

  // 20 颗高速崩散细碎冰渣
  const chips = [];
  for (let i = 0; i < 20; i++) {
    chips.push({
      angle: rng.range(-0.62, 0.62),
      reach: rng.range(18, 70),
      delay: rng.range(0.008, 0.06),
      life: rng.range(0.16, 0.3),
      size: rng.range(1.2, 2.5),
      bright: i % 3 === 0,
    });
  }

  let t = 0;
  return {
    update(dt) {
      t += dt;
    },
    draw(p) {
      if (t >= DURATION) return;

      // 1. 第 0~2 帧锋利八角冰晶棱爆（拒绝圆球光斑）
      if (t < 0.11) {
        const f = 1 - t / 0.11;
        if (t < 0.065) {
          drawCrystalStarBurst(p, C, 9.5 * (1 - t / 0.08), 0.95);
        }
        flare(p, 0, 0, 16 * f, f * 0.85, C);
        sparkle(p, 2, 0, 9 * f, WHITE, C[3], 0.5 * f);
        p.glow(2, 0, 14, C[3], 0.32 * f);
      }

      // 锯齿扇形冲击裂弧（向右侧迅速扩开破散）
      const arcU = seg(t, 0, 0.16);
      if (arcU < 1) {
        const rArc = 6 + 25 * ease.outCubic(arcU);
        const arcA = (1 - arcU) * 0.92;
        for (let i = -9; i <= 9; i++) {
          const a = (i / 9) * 0.64;
          const jag = (Math.abs(i) % 2 === 0 ? 1.8 : -1.0) * (1 - arcU * 0.5);
          const x = Math.cos(a) * (rArc + jag);
          const y = Math.sin(a) * (rArc + jag);
          p.dot(x, y, arcU < 0.3 ? WHITE : Math.abs(i) < 6 ? C[3] : C[2], arcA);
        }
      }

      // 2. 5 枚主扇形穿透冰刃疾射
      for (const b of blades) {
        const age = t - b.delay;
        if (age < 0 || age >= b.life) continue;
        const u = age / b.life;
        const dist = 4 + b.reach * ease.outQuart(u);
        const x = Math.cos(b.angle) * dist;
        const y = Math.sin(b.angle) * dist;
        const alpha = 1 - clamp((u - 0.56) / 0.44);
        const tail = (1 - u) * 20;
        const scale = u < 0.1 ? 0.7 + 0.3 * (u / 0.1) : 1 - u * 0.28;
        drawIceShardBlade(p, C, x, y, b.angle, b.len * scale, b.halfW * scale, tail, alpha, u < 0.15);
      }

      // 3. 伴随碎冰粒与细微冷闪
      for (const c of chips) {
        const age = t - c.delay;
        if (age < 0 || age >= c.life) continue;
        const u = age / c.life;
        const dist = 3 + c.reach * ease.outCubic(u);
        const x = Math.cos(c.angle) * dist;
        const y = Math.sin(c.angle) * dist;
        const alpha = 1 - clamp((u - 0.45) / 0.55);
        if (c.size > 1.8) {
          p.dot(x, y, c.bright ? WHITE : C[4], alpha);
          p.dot(x - Math.cos(c.angle) * 1.4, y - Math.sin(c.angle) * 1.4, C[2], alpha * 0.8);
        } else {
          p.dot(x, y, c.bright ? C[5] : C[3], alpha);
        }
      }
    },
  };
}
