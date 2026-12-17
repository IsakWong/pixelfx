// 移动暴风雪（随身寒潮风眼 · Idle 循环）：俯视角围绕玩家旋转的宽锐冰蓝风带与细风丝，
// 中心保持通透不糊白雾，确保敌方弹幕与预警 100% 可读。
import { fit, cycle, rng, clamp, sparkle, TAU, WHITE } from "../../core/index.js";
import { snowflake } from "../ice/_lib.js";
import { BLIZZARD_PALETTE, BLIZZARD_RADIUS, drawRimDiamond, drawWindRibbon, getBlizzardFlakes } from "./_blizzard-shape.js";

const DURATION = 1.2;

export const meta = {
  name: "移动暴风雪 · 持续",
  desc: "俯视角随身移动暴风雪 Idle：外圈宽锐冰蓝旋转风带与冰菱刻度，中环高速切线风丝与稀疏雪晶，中心通透不遮弹幕。",
  tags: ["ice", "blizzard", "aura", "field", "idle", "loop", "top-down", "custom"],
  size: [144, 144],
  origin: [72, 72],
  duration: DURATION,
  loop: true,
  fps: 30,
  bg: "dark",
  options: { palette: BLIZZARD_PALETTE, radius: BLIZZARD_RADIUS, seed: 19 },
};

export function draw(p, t, o) {
  const C = fit(o.palette, 6);
  const R = clamp(o.radius, 36, 62);
  const ph = (t % DURATION) / DURATION;
  const rotOuter = ph * TAU;
  const rotFast = ph * TAU * 2;

  // 1. 清晰贴地冰蓝外圈边界环（中心 0..0.42R 彻底留空）
  const rimSteps = 84;
  for (let i = 0; i < rimSteps; i++) {
    const a = (i / rimSteps) * TAU + rotOuter * 0.5;
    const wave = Math.sin(a * 6 - rotOuter * 3);
    if (wave < -0.52) continue;
    const norm = clamp((wave + 0.52) / 1.52);
    const aRim = 0.42 + 0.44 * norm;
    const cos = Math.cos(a), sin = Math.sin(a);
    p.dot(cos * R, sin * R, norm > 0.65 ? C[3] : C[2], aRim);
    p.dot(cos * (R + 1.3), sin * (R + 1.3), C[1], aRim * 0.7);
    if (norm > 0.72) {
      p.dot(cos * (R - 1.1), sin * (R - 1.1), C[4], aRim * 0.7);
    }
  }

  // 2. 外圈 6 道宽锐高速主风带
  for (let i = 0; i < 6; i++) {
    const aHead = (i / 6) * TAU + rotOuter + (i % 2) * 0.16;
    const rArc = R - 1.6 - (i % 2) * 3.0;
    drawWindRibbon(p, rArc, aHead, 0.86, 18, C, 0.94, i % 2 === 0 ? 2.4 : 1.7, i % 2 === 0);
  }

  // 3. 中环 4 道内卷寒风丝带
  for (let i = 0; i < 4; i++) {
    const aHead = (i / 4) * TAU + rotFast + 0.5;
    const rArc = R * (0.64 + (i % 2) * 0.1);
    drawWindRibbon(p, rArc, aHead, 0.66, 14, C, 0.76, 1.5, i % 2 === 0);
  }

  // 4. 边界 6 枚旋转小冰菱刻度
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + rotOuter + 0.44;
    drawRimDiamond(p, Math.cos(a) * (R + 0.6), Math.sin(a) * (R + 0.6), a + Math.PI * 0.5, C, 0.9);
  }

  // 5. 中环切线短促急风丝
  cycle(t, DURATION, 20, o.seed + 7, (g) => g.range(0.32, 0.54), (age, life, r) => {
    const u = age / life;
    const fade = Math.min(1, u / 0.16) * Math.min(1, (1 - u) / 0.35);
    if (fade <= 0.05) return;
    const r0 = R * r.range(0.46, 0.88);
    const aHead = r.range(0, TAU) + age * r.range(4.4, 6.8);
    drawWindRibbon(p, r0, aHead, r.range(0.32, 0.52), 9, C, fade * 0.72, 1.2, r.chance(0.35));
  });

  // 6. 稀疏旋转硬边雪晶
  const flakes = getBlizzardFlakes(o.seed);
  const flakeRamp = [C[0], C[1], C[2], C[2], C[3], C[4], C[4], C[5]];
  for (let i = 0; i < flakes.length; i++) {
    const f = flakes[i];
    const a = f.angle0 + ph * TAU * f.loops;
    const wobble = Math.sin(ph * TAU * 2 + i * 1.7) * 2.2;
    const rad = R * f.radiusFactor + wobble;
    const pulse = 0.58 + 0.34 * Math.sin(ph * TAU * 2 + i * 2.1);
    snowflake(p, Math.cos(a) * rad, Math.sin(a) * rad, f.size, a + ph * TAU * (f.spin >= 0 ? 1 : -1), f.design,
      f.bright ? flakeRamp : flakeRamp.slice(0, 7), { a: pulse });
  }

  // 7. 细碎冰霜星点
  cycle(t, DURATION, 18, o.seed + 29, (g) => g.range(0.28, 0.5), (age, life, r) => {
    const u = age / life;
    const fade = Math.sin(u * Math.PI);
    const rad = R * r.range(0.45, 0.95);
    const a = r.range(0, TAU) + age * r.range(3.8, 6.0);
    p.dot(Math.cos(a) * rad, Math.sin(a) * rad, r.chance(0.35) ? WHITE : C[3], fade * 0.85);
  });

  for (let i = 0; i < 4; i++) {
    const g = rng(o.seed, i, 83);
    const a = (i / 4) * TAU + rotFast * 0.5 + g.range(-0.3, 0.3);
    const rad = R * g.range(0.6, 0.94);
    const tw = Math.max(0, Math.sin((ph * 2 + i * 0.37) * TAU)) ** 10;
    if (tw > 0.1) {
      sparkle(p, Math.cos(a) * rad, Math.sin(a) * rad, 2.0 * tw, WHITE, C[3], tw * 0.45);
    }
  }

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + rotOuter;
    p.glow(Math.cos(a) * R, Math.sin(a) * R, 9, C[2], 0.12);
  }
}
