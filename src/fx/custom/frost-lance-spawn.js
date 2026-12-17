// 霜心穿透冰枪 · Spawn（出现阶段）：出膛垂直冰晶冲击环 + 冷白星闪，
// 冰枪自尾部向枪尖疾速凝结成形，末帧定格为完整冰枪无缝衔接 Idle。
import { WHITE, clamp, ease, fit, flare, sparkle } from "../../core/index.js";
import { LANCE_PALETTE, drawFrostLanceBody } from "./_frost-lance-shape.js";

const DURATION = 5 / 30; // 5 帧 @30fps

export const meta = {
  name: "霜心冰枪 · 出现",
  desc: "霜心穿透冰枪出膛 Spawn：垂直冰晶冲击环与冷白星闪，双翼冰枪迅速拉伸凝结，末帧无缝衔接飞行循环。",
  tags: ["ice", "lance", "projectile", "spawn", "directional", "one-shot", "top-down", "custom"],
  size: [64, 32],
  origin: [32, 16],
  duration: DURATION,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { palette: LANCE_PALETTE, seed: 53 },
};

export function draw(p, t, o) {
  const C = fit(o.palette, 6);
  const u = clamp(t / DURATION); // 末帧定格为完整冰枪，无缝衔接 Idle（对齐 ice-pillar-rise 规范）

  // 1. 起点垂直出膛冰晶冲击环
  const ringAlpha = 1 - u * 0.85;
  const ry = 3 + 10 * ease.outCubic(u);
  const rx = 1.5 + 3.2 * ease.outCubic(u);
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    p.dot(-12 + Math.cos(a) * rx, Math.sin(a) * ry, u < 0.35 ? WHITE : C[3], ringAlpha);
  }

  // 2. 冰枪本体从 0.25 迅速拉伸凝结至 1.0（第 0 帧纯白闪凝，末帧完整定格接 Idle）
  const stretch = 0.28 + 0.72 * ease.outCubic(u);
  drawFrostLanceBody(p, C, {
    stretch,
    alpha: 1,
    flash: u < 0.22,
    glintU: u * 0.3,
  });

  // 3. 出膛瞬间的冷白枪口星芒
  if (u < 0.65) {
    const f = 1 - u / 0.65;
    flare(p, -8, 0, 11 * f, f * 0.8, C);
    sparkle(p, 20 * stretch, 0, 6 * f, WHITE, C[3], 0.55 * f);
  }
}
