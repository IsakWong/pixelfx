import { cycle, fit, smooth, TAU } from "../../core/index.js";

// 毒气桶持续毒雾区域（CloudRadius = 3.0 → 16 PPU 下 48px 半径，画布 100×100）。
// 严格无缝循环（loop: true），每团雾叶独立左上受光，低饱和半透内场保证敌弹与角色清晰可读，边缘有机起伏标示毒区范围。
const CLOUD_RADIUS = 47;
const CLOUD_R2 = CLOUD_RADIUS * CLOUD_RADIUS;

export const meta = {
  name: "危险物·毒气持续雾",
  desc: "贴地翻涌的 3.0 格范围毒雾（无缝循环）：逐团立体受光的半透绿紫毒云、清晰有机边界、间歇鼓泡与飘浮孢子。",
  tags: ["custom", "hazard", "poison", "cloud", "area", "environment", "loop"],
  size: [100, 100],
  origin: [50, 50],
  duration: 1.6,
  loop: true,
  fps: 15,
  bg: "dark",
  options: {
    // 严格取自 docs/art/palettes/world-master.gpl 38 色世界母盘
    palette: ["#181425", "#68386c", "#193c3e", "#265c42", "#3e8948", "#63c74d", "#b55088", "#fee761"],
    seed: 419,
  },
};

const D = meta.duration;

// 9 团沿周期轨迹慢速盘旋的毒雾叶，保证 phase=0 与 phase=1 严丝合缝
const PUFFS = [
  { rx: 14, ry: 12, r: 22, phase: 0.0, dir: 1, wobble: 3.5 },
  { rx: 22, ry: 18, r: 19, phase: 0.14, dir: -1, wobble: 4.0 },
  { rx: 24, ry: 22, r: 18, phase: 0.28, dir: 1, wobble: 3.0 },
  { rx: 20, ry: 24, r: 19, phase: 0.42, dir: -1, wobble: 3.5 },
  { rx: 25, ry: 16, r: 17, phase: 0.56, dir: 1, wobble: 4.2 },
  { rx: 18, ry: 24, r: 18, phase: 0.70, dir: -1, wobble: 3.2 },
  { rx: 23, ry: 20, r: 17, phase: 0.84, dir: 1, wobble: 3.8 },
  { rx: 9, ry: 8, r: 24, phase: 0.35, dir: 1, wobble: 2.5 },
  { rx: 10, ry: 11, r: 21, phase: 0.78, dir: -1, wobble: 2.5 },
];

export function draw(p, t, options) {
  const colors = fit(options.palette, 8);
  const phase = (t / D) % 1;
  const rot = phase * TAU;
  const breathe = 0.90 + 0.10 * Math.sin(rot * 2);

  const activePuffs = PUFFS.map((pf, idx) => {
    const a = pf.phase * TAU + pf.dir * rot;
    const px = Math.cos(a) * pf.rx + Math.sin(rot * 2 + idx) * pf.wobble;
    const py = Math.sin(a) * pf.ry + Math.cos(rot * 2 - idx) * pf.wobble * 0.8;
    const pr = pf.r * (0.94 + 0.06 * Math.sin(rot * 2 + idx * 1.3));
    return { x: px, y: py, r: pr, r2: pr * pr };
  });

  // 贴地雾体 + 有机起伏像素边界
  p.each(-CLOUD_RADIUS, -CLOUD_RADIUS, CLOUD_RADIUS, CLOUD_RADIUS, (x, y, sx, sy) => {
    const d2 = x * x + y * y;
    if (d2 > CLOUD_R2) return;

    const d = Math.sqrt(d2);
    const angle = Math.atan2(y, x);
    const edgeR = (CLOUD_RADIUS - 2.0) + 1.8 * Math.sin(angle * 7 + rot) + 0.9 * Math.cos(angle * 11 - rot * 2);
    if (d > edgeR) return;

    // 外圈可读边界（暗紫外缘 + 间断毒绿柔光，清晰标示 3.0 格毒区且不刺眼）
    const rimDist = edgeR - d;
    if (rimDist <= 2.4) {
      const seg = Math.sin(angle * 10 + rot * 2) + 0.4 * Math.cos(angle * 6 - rot);
      if (rimDist <= 1.2 && seg > 0.15) {
        p.blendPx(sx, sy, colors[5], 0.50 * breathe);
      } else {
        p.blendPx(sx, sy, colors[1], 0.46);
      }
      return;
    }

    // 逐团评估最大密度并计算该雾团自身的局部左上受光（无硬切线）
    let density = 0;
    let bestPuff = null;
    for (const pf of activePuffs) {
      const dx = x - pf.x;
      const dy = y - pf.y;
      const v = 1 - (dx * dx + dy * dy) / pf.r2;
      if (v > density) {
        density = v;
        bestPuff = pf;
      }
    }

    const swirl = 0.11 * Math.sin(x * 0.21 + y * 0.17 + rot) + 0.08 * Math.cos(y * 0.25 - x * 0.15 - rot);
    const field = density + swirl;
    const radialFade = 1 - smooth(edgeR - 11, edgeR - 2, d);

    if (field > 0.54 && bestPuff != null) {
      // 雾团局部左上脊线更亮、右下腹面偏暗，呈现饱满的像素云团立体感
      const localLit = ((x - bestPuff.x) * 0.45 + (y - bestPuff.y) * 0.75) / bestPuff.r;
      if (localLit < -0.22 && field > 0.68) {
        p.blendPx(sx, sy, colors[5], 0.34 * radialFade);
      } else if (localLit < 0.25) {
        p.blendPx(sx, sy, colors[4], 0.36 * radialFade);
      } else {
        p.blendPx(sx, sy, colors[3], 0.34 * radialFade);
      }
    } else if (field > 0.26) {
      p.blendPx(sx, sy, colors[3], 0.27 * radialFade);
    } else if (field > 0.05) {
      p.blendPx(sx, sy, colors[2], 0.21 * radialFade);
    } else {
      p.blendPx(sx, sy, colors[1], 0.15);
    }
  });

  // 间歇鼓胀并破裂的毒泡（cycle 保证无缝循环）
  cycle(t, D, 13, options.seed, (g) => g.range(0.55, 0.95), (age, life, r) => {
    const u = age / life;
    const a = r.range(0, TAU);
    const dist = Math.sqrt(r.next()) * (CLOUD_RADIUS - 10);
    const cx = Math.cos(a) * dist;
    const cy = Math.sin(a) * dist - u * 4.5;
    const maxR = r.range(2.4, 4.4);

    if (u < 0.78) {
      const br = maxR * Math.sin((u / 0.78) * Math.PI * 0.5);
      p.disc(cx, cy, br, colors[1], 0.66);
      if (br >= 1.8) {
        p.disc(cx - 0.3, cy - 0.3, br - 0.9, colors[4], 0.74);
        p.px(cx - br * 0.35, cy - br * 0.35, u > 0.45 ? colors[7] : colors[5]);
      }
    } else {
      const pop = (u - 0.78) / 0.22;
      const pr = maxR * (1.05 + 0.38 * pop);
      const pts = 6;
      for (let k = 0; k < pts; k++) {
        const pa = (k * TAU) / pts + a;
        p.dot(cx + Math.cos(pa) * pr, cy + Math.sin(pa) * pr, pop < 0.45 ? colors[7] : colors[5], 0.78 * (1 - pop));
      }
    }
  });

  // 飘浮毒孢子微光点
  cycle(t, D, 16, options.seed + 53, (g) => g.range(0.7, 1.2), (age, life, r) => {
    const u = age / life;
    const a = r.range(0, TAU);
    const dist = Math.sqrt(r.next()) * (CLOUD_RADIUS - 6);
    const x = Math.cos(a) * dist + Math.sin(u * TAU + a) * 2.5;
    const y = Math.sin(a) * dist - u * 6;
    const alpha = Math.sin(u * Math.PI) * 0.85;
    if (alpha < 0.15) return;
    p.dot(x, y, u < 0.35 ? colors[7] : colors[5], alpha);
  });
}
