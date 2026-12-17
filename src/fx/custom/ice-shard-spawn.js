// 碎冰穿透冰屑 · Spawn（出现阶段）：微小八角脆裂星闪中弹出冰刃成形，末帧衔接 Idle。
import { WHITE, clamp, ease, fit, sparkle } from "../../core/index.js";
import { SHARD_PALETTE, drawIceShardBody } from "./_ice-shard-shape.js";

const DURATION = 4 / 30; // 4 帧 @30fps

export const meta = {
  name: "碎冰冰屑 · 出现",
  desc: "碎冰穿透冰屑 Spawn：冷白八角脆裂星闪中迅速凝出对称棱形冰刃，末帧无缝衔接飞行循环。",
  tags: ["ice", "shatter", "shard", "projectile", "spawn", "directional", "one-shot", "top-down", "custom"],
  size: [40, 24],
  origin: [20, 12],
  duration: DURATION,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { palette: SHARD_PALETTE, seed: 39 },
};

export function draw(p, t, o) {
  const C = fit(o.palette, 6);
  const u = clamp(t / DURATION); // 末帧定格为完整冰刃，无缝衔接 Idle

  // 第 0~1 帧微小八角脆裂十字
  if (u < 0.7) {
    const f = 1 - u / 0.7;
    sparkle(p, -2, 0, 7 * f, WHITE, C[3], 0.65 * f);
  }

  // 冰刃由 0.35 迅速弹展至 1.0，末帧完整衔接 Idle
  const scale = 0.38 + 0.62 * ease.outBack(u);
  drawIceShardBody(p, C, {
    scale: Math.min(1.06, scale),
    alpha: 1,
    flash: u < 0.28,
    pulse: 1 - u,
  });
}
