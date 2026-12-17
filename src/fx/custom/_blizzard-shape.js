// 移动暴风雪风眼共享几何：风带丝带、冰菱边界刻度与雪晶配置，
// 确保 Spawn -> Idle -> Die 三阶段完全同形同频衔接。
import { rng, TAU, WHITE } from "../../core/index.js";
import { flakeDesign } from "../ice/_lib.js";

export const BLIZZARD_PALETTE = ["#262b44", "#124e89", "#0099db", "#2ce8f5", "#c0cbdc", "#ffffff"];
export const BLIZZARD_RADIUS = 54;

const FLAKE_PLANS = new Map();
export function getBlizzardFlakes(seed) {
  let list = FLAKE_PLANS.get(seed);
  if (list) return list;
  list = [];
  for (let i = 0; i < 12; i++) {
    const r = rng(seed, i, 41);
    list.push({
      radiusFactor: r.range(0.48, 0.92),
      angle0: (i / 12) * TAU + r.range(-0.2, 0.2),
      loops: i % 3 === 0 ? 2 : 1,
      size: i % 3 === 0 ? r.range(2.8, 3.5) : r.range(1.7, 2.3),
      spin: r.range(-2.6, 2.6),
      design: flakeDesign(r),
      bright: i % 3 === 0,
    });
  }
  FLAKE_PLANS.set(seed, list);
  return list;
}

/** 沿圆弧画一段头厚尾尖的锋利像素寒风丝带（外亮内暗双层结构） */
export function drawWindRibbon(p, r, aHead, span, steps, C, alpha, thickness, hot) {
  if (r < 4 || alpha <= 0.04) return;
  for (let j = 0; j < steps; j++) {
    const u0 = j / steps;
    const u1 = (j + 1) / steps;
    const a0 = aHead - u0 * span;
    const a1 = aHead - u1 * span;
    const r0 = Math.max(2, r - u0 * 3.2);
    const r1 = Math.max(2, r - u1 * 3.2);
    const fade = (1 - u0) * alpha;
    if (fade < 0.06) continue;

    const wProfile = u0 < 0.14 ? u0 / 0.14 : 1 - (u0 - 0.14) / 0.86;
    const w = thickness * wProfile;
    const cMain = u0 < 0.16 && hot ? C[5] : u0 < 0.42 ? C[3] : u0 < 0.76 ? C[2] : C[1];

    p.line(Math.cos(a0) * r0, Math.sin(a0) * r0, Math.cos(a1) * r1, Math.sin(a1) * r1, cMain, fade);
    if (w >= 1.1) {
      p.line(Math.cos(a0) * (r0 - 1.3), Math.sin(a0) * (r0 - 1.3),
        Math.cos(a1) * (r1 - 1.3), Math.sin(a1) * (r1 - 1.3), u0 < 0.35 ? C[2] : C[1], fade * 0.88);
    }
    if (w >= 2.0) {
      p.line(Math.cos(a0) * (r0 + 1.1), Math.sin(a0) * (r0 + 1.1),
        Math.cos(a1) * (r1 + 1.1), Math.sin(a1) * (r1 + 1.1), hot && u0 < 0.25 ? C[5] : C[4], fade * 0.78);
    }
  }
}

/** 锐利冰菱边界刻度 */
export function drawRimDiamond(p, x, y, angle, C, alpha, scale = 1) {
  if (alpha <= 0.05 || scale <= 0.15) return;
  const cos = Math.cos(angle), sin = Math.sin(angle);
  const tip = [x + cos * 3.8 * scale, y + sin * 3.8 * scale];
  const back = [x - cos * 3.8 * scale, y - sin * 3.8 * scale];
  const left = [x - sin * 1.9 * scale, y + cos * 1.9 * scale];
  const right = [x + sin * 1.9 * scale, y - cos * 1.9 * scale];
  p.poly([tip, left, back], C[4], alpha);
  p.poly([tip, right, back], C[2], alpha);
  p.dot(tip[0], tip[1], WHITE, alpha);
}
