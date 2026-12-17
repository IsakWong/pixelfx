// 霜心穿透冰枪 · Idle（飞行循环）：带后掠双冰翼的穿透冰枪高速飞行，
// 对称顶面受光适配 360° 旋转，脊线流光向后疾扫、翼尖剥离细霜刺与冷蓝尾流。
import { WHITE, cycle, fit, sparkle } from "../../core/index.js";
import { LANCE_PALETTE, drawFrostLanceBody } from "./_frost-lance-shape.js";

const DURATION = 0.4; // 12 帧 @30fps 无缝循环

export const meta = {
  name: "霜心冰枪 · 飞行",
  desc: "霜心穿透冰枪飞行 Idle：对称后掠双翼冰枪高速前冲，脊线冷白流光疾扫，翼尖持续剥离细霜刺与尾流。",
  tags: ["ice", "lance", "projectile", "idle", "loop", "directional", "top-down", "custom"],
  size: [64, 32],
  origin: [32, 16],
  duration: DURATION,
  loop: true,
  fps: 30,
  bg: "dark",
  options: { palette: LANCE_PALETTE, seed: 53 },
};

export function draw(p, t, o) {
  const C = fit(o.palette, 6);
  const ph = (t % DURATION) / DURATION;

  // 1. 尾部三股极细冷蓝高速尾流（无缝循环）
  const wave = Math.sin(ph * Math.PI * 2);
  p.line(-16, 0, -30, 0, (u) => (u < 0.35 ? C[4] : u < 0.7 ? C[3] : C[1]), (u) => (1 - u) * 0.9);
  p.line(-11, -7, -27, -8.5 + wave * 0.8, (u) => (u < 0.45 ? C[3] : C[1]), (u) => (1 - u) * 0.72);
  p.line(-11, 7, -27, 8.5 - wave * 0.8, (u) => (u < 0.45 ? C[3] : C[1]), (u) => (1 - u) * 0.72);

  // 2. 翼尖与尾部不断向后剥离的细碎霜刺（周期循环）
  cycle(t, DURATION, 10, o.seed + 11, (g) => g.range(0.14, 0.24), (age, life, r, i) => {
    const u = age / life;
    const side = i % 2 === 0 ? -1 : 1;
    const x = -8 - u * r.range(14, 21);
    const y = side * (r.range(3.5, 8.5) + u * 2.5);
    const alpha = 1 - u;
    p.line(x, y, x - 3 * (1 - u * 0.4), y, u < 0.35 ? WHITE : C[3], alpha);
  });

  // 3. 对称后掠双翼冰枪主体（脊线冷白流光周期向后扫过）
  drawFrostLanceBody(p, C, { stretch: 1, alpha: 1, flash: false, glintU: ph });

  // 4. 枪尖高频冷芒呼吸
  const tipPulse = 0.75 + 0.25 * Math.sin(ph * Math.PI * 4);
  sparkle(p, 21, 0, 4.5 * tipPulse, WHITE, C[3], 0.42 * tipPulse);
  p.glow(16, 0, 9, C[3], 0.22);
}
