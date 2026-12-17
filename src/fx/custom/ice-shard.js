// 碎冰穿透冰屑 · Idle（飞行循环）：高速飞掠的对称棱形冰刃，
// 锐利白脊脉动 + 青蓝细长速度尾针 + 剥离碎霜微粒。
import { WHITE, cycle, fit } from "../../core/index.js";
import { SHARD_PALETTE, drawIceShardBody } from "./_ice-shard-shape.js";

const DURATION = 0.3; // 9 帧 @30fps 无缝循环

export const meta = {
  name: "碎冰冰屑 · 飞行",
  desc: "碎冰穿透冰屑飞行 Idle：对称棱形锋利冰刃高速穿行，带青蓝速度尾针与向后剥离的微霜粒。",
  tags: ["ice", "shatter", "shard", "projectile", "idle", "loop", "directional", "top-down", "custom"],
  size: [40, 24],
  origin: [20, 12],
  duration: DURATION,
  loop: true,
  fps: 30,
  bg: "dark",
  options: { palette: SHARD_PALETTE, seed: 39 },
};

export function draw(p, t, o) {
  const C = fit(o.palette, 6);
  const ph = (t % DURATION) / DURATION;
  const pulse = 0.5 + 0.5 * Math.sin(ph * Math.PI * 2);

  // 速度尾针（头亮尾淡，不越出左边界 -20）
  const tailLen = 9 + pulse * 2;
  p.line(-7, 0, -7 - tailLen, 0,
    (u) => (u < 0.3 ? C[4] : u < 0.68 ? C[3] : C[1]),
    (u) => (1 - u) * 0.9);

  // 向后飘离的细碎霜粒
  cycle(t, DURATION, 6, o.seed + 5, (g) => g.range(0.12, 0.2), (age, life, r, i) => {
    const u = age / life;
    const x = -5 - u * r.range(9, 13);
    const y = (i % 2 === 0 ? -1 : 1) * (r.range(1.5, 4.5) + u * 1.5);
    p.dot(x, y, u < 0.35 ? WHITE : C[3], 1 - u);
  });

  // 对称棱形冰刃主体
  drawIceShardBody(p, C, { scale: 1, alpha: 1, flash: false, pulse });
  p.glow(4, 0, 6, C[3], 0.2);
}
