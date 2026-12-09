import { fit, TAU } from "../../core/index.js";

/**
 * 危险物地面范围预警环公共绘制逻辑（无缝循环，贴合 16 PPU 精确半径）。
 * 由爆炸 / 冰冻 / 毒雾 3 个 1× 原尺寸入口各自传入对应画布半径与世界母盘色阶，避免任何小数缩放。
 */
export function drawHazardWarningRing(p, t, duration, radius, palette) {
  const colors = fit(palette, 6);
  const phase = (t / duration) % 1;
  const rot = phase * TAU;
  const pulse = 0.65 + 0.35 * Math.sin(phase * TAU);
  const outer = radius - 1;
  const outer2 = outer * outer;

  // 向外扩至判定边界的急促脉冲波纹，提示即将引爆
  const waveR = 6 + (outer - 8) * phase;

  p.each(-outer, -outer, outer, outer, (x, y, sx, sy) => {
    const d2 = x * x + y * y;
    if (d2 > outer2) return;

    const d = Math.sqrt(d2);
    const a = Math.atan2(y, x);

    // 外圈旋转虚线精确边界（24 段）
    if (d >= outer - 2.6) {
      const seg = Math.floor((((((a + rot * 0.5) / TAU) % 1) + 1) % 1) * 24);
      if (seg % 2 === 0) {
        const bright = d >= outer - 1.8 && d <= outer - 0.6;
        p.blendPx(sx, sy, bright ? (seg % 4 === 0 ? colors[5] : colors[4]) : colors[2], 0.92);
      } else {
        p.blendPx(sx, sy, colors[0], 0.45);
      }
      return;
    }

    // 扩张预警扫描波纹
    const dw = Math.abs(d - waveR);
    if (dw <= 1.6) {
      const wa = (1 - dw / 1.6) * (0.35 + 0.55 * phase);
      p.blendPx(sx, sy, phase > 0.65 ? colors[4] : colors[3], wa);
      return;
    }

    // 极淡的 4px 像素斜纹底面提示波及区，不抢主角与弹幕对比度
    const hatch = (((x + y) % 6) + 6) % 6 === 0;
    if (hatch) {
      p.blendPx(sx, sy, colors[2], 0.16 * pulse);
    } else {
      p.blendPx(sx, sy, colors[1], 0.08 * pulse);
    }
  });

  // 四向像素准星角标，强化圆形范围锚点
  for (let i = 0; i < 4; i++) {
    const a = (i * TAU) / 4 + Math.PI * 0.25;
    const cx = Math.cos(a) * (outer - 4);
    const cy = Math.sin(a) * (outer - 4);
    p.dot(cx, cy, colors[5], 0.9);
    p.dot(cx - Math.cos(a) * 2, cy - Math.sin(a) * 2, colors[3], 0.8);
  }
}
