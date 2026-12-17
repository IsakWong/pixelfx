// 碎冰穿透冰屑共享几何（对称顶面受光，供扇形碎冰与追踪冰刺 360° 飞行）。
import { WHITE } from "../../core/index.js";

export const SHARD_PALETTE = ["#262b44", "#124e89", "#0099db", "#2ce8f5", "#c0cbdc", "#ffffff"];

/**
 * 绘制对称棱形锋利冰屑投射物（锚点 (0,0)，朝右飞行）。
 */
export function drawIceShardBody(p, C, opts = {}) {
  const scale = opts.scale ?? 1;
  const alpha = opts.alpha ?? 1;
  const flash = opts.flash ?? false;
  const pulse = opts.pulse ?? 0;

  if (alpha <= 0.04 || scale <= 0.05) return;

  const tipX = 10 * scale;
  const midX = 1 * scale;
  const tailX = -8 * scale;
  const halfH = 3.1 * scale;

  if (flash) {
    p.poly([[tipX, 0], [midX, -halfH], [tailX, 0], [midX, halfH]], WHITE, alpha);
    return;
  }

  // 1px 深冷闭合描边（上下完全对称）
  p.poly([[tipX + 1, 0], [midX, -halfH - 1], [tailX - 1, 0], [midX, halfH + 1]], C[0], alpha);
  // 外层冰蓝 + 内层亮青 + 中心白脊
  p.poly([[tipX, 0], [midX, -halfH], [tailX, 0], [midX, halfH]], C[2], alpha);
  p.poly([[tipX - 0.5, 0], [midX + 0.5, -halfH * 0.55], [tailX + 2.5, 0], [midX + 0.5, halfH * 0.55]],
    pulse > 0.5 ? C[4] : C[3], alpha);
  p.line(tailX + 3, 0, tipX, 0, WHITE, alpha);
  p.px(tipX, 0, WHITE);
}
