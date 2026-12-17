// 霜心穿透冰枪共享几何（对称顶面受光，适配 360° 任意角度旋转发射）。
import { WHITE } from "../../core/index.js";

export const LANCE_PALETTE = ["#262b44", "#124e89", "#0099db", "#2ce8f5", "#c0cbdc", "#ffffff"];

/**
 * 绘制对称顶面受光的后掠双翼冰枪主体（锚点 (0,0) 位于枪身中段，朝右飞行）。
 * @param {object} p Painter
 * @param {number[]} C 6 色冰系调色板
 * @param {object} opts { stretch, alpha, flash, glintU }
 */
export function drawFrostLanceBody(p, C, opts = {}) {
  const stretch = opts.stretch ?? 1;   // Spawn 时由 0.25 -> 1.0 拉伸凝结
  const alpha = opts.alpha ?? 1;
  const flash = opts.flash ?? false;
  const glintU = opts.glintU ?? -1;    // 0..1 沿枪脊向后疾扫的高光波

  if (alpha <= 0.04 || stretch <= 0.05) return;

  const headX = 20 * stretch;
  const neckX = 3 * stretch;
  const tailX = -18 * stretch;
  const halfH = 4.2 * Math.min(1, stretch * 1.15);
  const wingTipX = -10 * stretch;
  const wingSpan = 9.2 * Math.min(1, stretch * 1.1);

  if (flash) {
    p.poly([
      [headX + 1, 0],
      [neckX, -halfH],
      [tailX, 0],
      [neckX, halfH],
    ], WHITE, alpha);
    p.poly([[neckX + 4, -halfH + 1], [wingTipX, -wingSpan], [neckX - 5, -halfH + 1]], WHITE, alpha);
    p.poly([[neckX + 4, halfH - 1], [wingTipX, wingSpan], [neckX - 5, halfH - 1]], WHITE, alpha);
    return;
  }

  // 1px 深冷闭合外描边（上下完全对称，360° 旋转无光照违和）
  p.poly([
    [headX + 2, 0],
    [neckX, -halfH - 1],
    [tailX - 1, 0],
    [neckX, halfH + 1],
  ], C[0], alpha);

  // 后掠双冰翼外暗边 + 主体冰蓝切面 + 前缘高光刃
  for (const s of [-1, 1]) {
    p.poly([
      [neckX + 5, s * (halfH - 0.5)],
      [wingTipX - 1, s * (wingSpan + 1)],
      [neckX - 6, s * (halfH - 0.5)],
    ], C[0], alpha * 0.92);
    p.poly([
      [neckX + 4, s * (halfH - 0.5)],
      [wingTipX, s * wingSpan],
      [neckX - 5, s * (halfH - 0.5)],
    ], C[2], alpha);
    p.line(neckX + 4, s * (halfH - 0.5), wingTipX, s * wingSpan, C[4], alpha);
    p.dot(wingTipX, s * wingSpan, WHITE, alpha);
  }

  // 枪身主棱面（外缘冰蓝 C[2]，内层亮青 C[3]，对称顶脊 C[4]/WHITE）
  p.poly([[headX + 1, 0], [neckX, -halfH], [tailX, 0], [neckX, halfH]], C[2], alpha);
  p.poly([[headX, 0], [neckX + 1, -halfH * 0.62], [tailX + 4, 0], [neckX + 1, halfH * 0.62]], C[3], alpha);
  p.poly([[headX - 1, 0], [neckX + 2, -halfH * 0.3], [tailX + 8, 0], [neckX + 2, halfH * 0.3]], C[4], alpha);

  // 中心冷白核心脊线与极亮枪尖
  p.line(tailX + 5, 0, headX + 1, 0, WHITE, alpha);
  p.px(headX + 1, 0, WHITE);

  // 沿枪脊自枪尖向尾部高速掠过的冷白流光段
  if (glintU >= 0 && glintU <= 1) {
    const gx = headX - 2 - glintU * (headX - tailX - 6);
    p.line(gx - 3, 0, gx + 3, 0, WHITE, alpha);
    p.dot(gx, -1, C[5], alpha * 0.85);
    p.dot(gx, 1, C[5], alpha * 0.85);
  }
}
