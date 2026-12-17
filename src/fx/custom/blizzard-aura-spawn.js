// 移动暴风雪风眼 · Spawn（起风展开阶段）：
// 中心冷白星闪瞬间向外掀开 6 道旋转寒风丝带至满半径 R=54，末帧平滑衔接 blizzard-aura Idle。
import { TAU, WHITE, clamp, ease, fit, flare, sparkle } from "../../core/index.js";
import { snowflake } from "../ice/_lib.js";
import { BLIZZARD_PALETTE, BLIZZARD_RADIUS, drawRimDiamond, drawWindRibbon, getBlizzardFlakes } from "./_blizzard-shape.js";

const DURATION = 0.3; // 9 帧 @30fps

export const meta = {
  name: "移动暴风雪 · 起风",
  desc: "移动暴风雪 Spawn：中心冷白星闪向外高速旋张出 6 道冰蓝风带与冰菱刻度，末帧无缝衔接风眼循环。",
  tags: ["ice", "blizzard", "aura", "field", "spawn", "one-shot", "top-down", "custom"],
  size: [144, 144],
  origin: [72, 72],
  duration: DURATION,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { palette: BLIZZARD_PALETTE, radius: BLIZZARD_RADIUS, seed: 19 },
};

export function draw(p, t, o) {
  const C = fit(o.palette, 6);
  const targetR = clamp(o.radius, 36, 62);
  const u = clamp(t / DURATION); // 末帧精准落位至满半径完整风眼，无缝衔接 Idle
  const grow = ease.outCubic(u);
  const R = 10 + (targetR - 10) * grow;
  // 旋转角在末帧精准落到 rotOuter = 0，无缝对齐 Idle 的第 0 帧
  const rotOuter = -(1 - u) * 1.35;
  const rotFast = -(1 - u) * 2.4;

  // 1. 起风初帧冷白十字星闪（仅在前 3 帧闪过，立刻让出中心通透视野）
  if (u < 0.42) {
    const f = 1 - u / 0.42;
    flare(p, 0, 0, 20 * f, f * 0.85, C);
    sparkle(p, 0, 0, 11 * f, WHITE, C[3], 0.6 * f);
  }

  // 2. 边界虚线环随扩张浮现
  if (u > 0.22) {
    const rimA = clamp((u - 0.22) / 0.78);
    const rimSteps = 84;
    for (let i = 0; i < rimSteps; i++) {
      const a = (i / rimSteps) * TAU + rotOuter * 0.5;
      const wave = Math.sin(a * 6 - rotOuter * 3);
      if (wave < -0.52) continue;
      const norm = clamp((wave + 0.52) / 1.52);
      const aRim = (0.42 + 0.44 * norm) * rimA;
      p.dot(Math.cos(a) * R, Math.sin(a) * R, norm > 0.65 ? C[3] : C[2], aRim);
      p.dot(Math.cos(a) * (R + 1.3), Math.sin(a) * (R + 1.3), C[1], aRim * 0.7);
    }
  }

  // 3. 6 道主风带由内向外旋张铺开
  for (let i = 0; i < 6; i++) {
    const aHead = (i / 6) * TAU + rotOuter + (i % 2) * 0.16;
    const rArc = Math.max(8, R - 1.6 - (i % 2) * 3.0);
    drawWindRibbon(p, rArc, aHead, 0.35 + 0.51 * grow, 16, C, 0.94,
      (i % 2 === 0 ? 2.4 : 1.7) * (0.65 + 0.35 * grow), i % 2 === 0 || u < 0.35);
  }

  // 4. 中环 4 道内卷风丝同步展开
  if (u > 0.18) {
    const kIn = clamp((u - 0.18) / 0.82);
    for (let i = 0; i < 4; i++) {
      const aHead = (i / 4) * TAU + rotFast + 0.5;
      const rArc = R * (0.64 + (i % 2) * 0.1);
      drawWindRibbon(p, rArc, aHead, 0.66 * kIn, 12, C, 0.76 * kIn, 1.5, i % 2 === 0);
    }
  }

  // 5. 6 枚冰菱刻度从外缘凝出落位
  if (u > 0.35) {
    const dk = ease.outBack(clamp((u - 0.35) / 0.65));
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + rotOuter + 0.44;
      drawRimDiamond(p, Math.cos(a) * (R + 0.6), Math.sin(a) * (R + 0.6), a + Math.PI * 0.5, C, 0.9, Math.min(1.05, dk));
    }
  }

  // 6. 雪晶在后半段渐显并精准汇入 Idle 初始位
  if (u > 0.4) {
    const fk = clamp((u - 0.4) / 0.6);
    const flakes = getBlizzardFlakes(o.seed);
    const flakeRamp = [C[0], C[1], C[2], C[2], C[3], C[4], C[4], C[5]];
    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      const a = f.angle0 - (1 - fk) * 0.5;
      const rad = R * f.radiusFactor;
      snowflake(p, Math.cos(a) * rad, Math.sin(a) * rad, f.size, a, f.design,
        f.bright ? flakeRamp : flakeRamp.slice(0, 7), { a: 0.72 * fk });
    }
  }
}
