// 移动暴风雪风眼 · Die（风息散去阶段）：
// 承接 Idle 完整风圈，6 道风带与冰菱刻度向外甩散拉薄、雪晶飘离融化，自然归零不突兀。
import { TAU, clamp, ease, fit } from "../../core/index.js";
import { snowflake } from "../ice/_lib.js";
import { BLIZZARD_PALETTE, BLIZZARD_RADIUS, drawRimDiamond, drawWindRibbon, getBlizzardFlakes } from "./_blizzard-shape.js";

const DURATION = 0.36; // 11 帧 @30fps

export const meta = {
  name: "移动暴风雪 · 消散",
  desc: "移动暴风雪 Die：承接风眼边界，风带向外甩散拉细、冰菱与雪晶飘离融化归零。",
  tags: ["ice", "blizzard", "aura", "field", "die", "one-shot", "top-down", "custom"],
  size: [144, 144],
  origin: [72, 72],
  duration: DURATION,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { palette: BLIZZARD_PALETTE, radius: BLIZZARD_RADIUS, seed: 19 },
};

export function draw(p, t, o) {
  if (t >= DURATION) return;
  const C = fit(o.palette, 6);
  const baseR = clamp(o.radius, 36, 62);
  const u = clamp(t / DURATION);
  const fade = 1 - ease.inQuad(u);
  const drift = ease.outCubic(u);
  // 外甩半径严守画布内（<= 65px < 72px）
  const R = Math.min(64, baseR + 9 * drift);
  const rotOuter = drift * 1.1;
  const rotFast = drift * 1.9;

  // 1. 外圈边界环渐碎淡出
  if (u < 0.72) {
    const rimA = 1 - u / 0.72;
    const rimSteps = 72;
    for (let i = 0; i < rimSteps; i++) {
      const a = (i / rimSteps) * TAU + rotOuter * 0.5;
      const wave = Math.sin(a * 6 - rotOuter * 3);
      if (wave < -0.3 + u * 0.9) continue;
      p.dot(Math.cos(a) * R, Math.sin(a) * R, C[2], rimA * 0.75);
    }
  }

  // 2. 6 道主风带边转边甩散变细
  for (let i = 0; i < 6; i++) {
    const aHead = (i / 6) * TAU + rotOuter + (i % 2) * 0.16;
    const rArc = R - 1.6 - (i % 2) * 3.0;
    drawWindRibbon(p, rArc, aHead, 0.86 * (1 - u * 0.55), 14, C, 0.94 * fade,
      (i % 2 === 0 ? 2.4 : 1.7) * (1 - u * 0.7), false);
  }

  // 3. 中环 4 道风丝同步淡散
  for (let i = 0; i < 4; i++) {
    const aHead = (i / 4) * TAU + rotFast + 0.5;
    const rArc = R * (0.64 + (i % 2) * 0.1);
    drawWindRibbon(p, rArc, aHead, 0.66 * (1 - u * 0.6), 10, C, 0.72 * fade, 1.2 * (1 - u * 0.6), false);
  }

  // 4. 6 枚冰菱向外小幅飘离缩融
  if (u < 0.78) {
    const dk = 1 - u / 0.78;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + rotOuter + 0.44;
      const rD = Math.min(65, R + 2 * drift);
      drawRimDiamond(p, Math.cos(a) * rD, Math.sin(a) * rD, a + Math.PI * 0.5, C, 0.88 * dk, dk);
    }
  }

  // 5. 雪晶顺势飘散淡出
  const flakes = getBlizzardFlakes(o.seed);
  const flakeRamp = [C[0], C[1], C[2], C[2], C[3], C[4], C[4], C[5]];
  for (let i = 0; i < flakes.length; i++) {
    const f = flakes[i];
    const a = f.angle0 + drift * 0.85;
    const rad = Math.min(64, baseR * f.radiusFactor + 10 * drift);
    snowflake(p, Math.cos(a) * rad, Math.sin(a) * rad, f.size * (1 - u * 0.35), a, f.design,
      flakeRamp.slice(0, 7), { a: 0.7 * fade });
  }
}
