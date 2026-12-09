// Boss 迪斯科安全区预告：提前 1.5 秒标示即将亮起的下一块迪斯科安全区位置。
// 采用收缩定位环 + 旋转青金虚线框 + 中心菱形准星，与激活态绚丽舞池形成清晰区分。
import { hex, TAU, WHITE } from "../../core/index.js";

export const meta = {
  name: "Boss 迪斯科预告圈",
  desc: "即将亮起的迪斯科安全区预告：旋转青金虚线边框、向内收缩波纹与中心定位准星。",
  tags: ["boss", "disco", "telegraph", "warning", "loop", "custom"],
  size: [128, 128],
  origin: [64, 64],
  duration: 0.8,
  loop: true,
  fps: 15,
  bg: "dark",
  options: {
    seed: 19,
  },
};

const CYAN_HI = hex("#2ce8f5");
const CYAN_MID = hex("#0099db");
const GOLD_HI = hex("#fee761");
const GOLD_MID = hex("#feae34");
const DEEP = hex("#181425");

const OUTER_RADIUS = 61;

export function draw(p, t) {
  const phase = (t / meta.duration) % 1;
  const rot = phase * TAU;
  const pulse = 0.55 + 0.45 * Math.sin(phase * TAU);

  // 向内收缩的两道预告波纹环
  const r1 = OUTER_RADIUS - phase * 44;
  const r2 = OUTER_RADIUS - ((phase + 0.5) % 1) * 44;

  p.each(-OUTER_RADIUS, -OUTER_RADIUS, OUTER_RADIUS, OUTER_RADIUS, (x, y, sx, sy) => {
    const dist = Math.sqrt(x * x + y * y);
    if (dist > OUTER_RADIUS) return;

    // 外圈旋转虚线框
    if (dist >= OUTER_RADIUS - 3.6) {
      const angle = Math.atan2(y, x) + rot;
      const seg = Math.floor((((angle / TAU) % 1) + 1) % 1 * 24);
      if (seg % 2 === 0) {
        const isCore = dist >= OUTER_RADIUS - 2.5 && dist <= OUTER_RADIUS - 0.8;
        p.blendPx(sx, sy, isCore ? (seg % 4 === 0 ? WHITE : CYAN_HI) : CYAN_MID, 0.92);
      } else if (dist >= OUTER_RADIUS - 1.6) {
        p.blendPx(sx, sy, DEEP, 0.55);
      }
      return;
    }

    // 收缩波纹 1 / 2
    const d1 = Math.abs(dist - r1);
    if (d1 < 1.8 && r1 > 10) {
      const a1 = (1 - d1 / 1.8) * (0.38 + 0.50 * (1 - phase));
      p.blendPx(sx, sy, GOLD_HI, a1);
      return;
    }
    const p2 = (phase + 0.5) % 1;
    const d2 = Math.abs(dist - r2);
    if (d2 < 1.8 && r2 > 10) {
      const a2 = (1 - d2 / 1.8) * (0.38 + 0.50 * (1 - p2));
      p.blendPx(sx, sy, CYAN_HI, a2);
      return;
    }

    // 微弱预热舞池格网（提示此处即将点亮为舞池）
    const lx = ((x + 64) % 16 + 16) % 16;
    const ly = ((y + 64) % 16 + 16) % 16;
    if (lx === 0 || ly === 0) {
      p.blendPx(sx, sy, CYAN_MID, 0.22 * pulse);
    } else if (dist < OUTER_RADIUS - 4) {
      p.blendPx(sx, sy, CYAN_MID, 0.08);
    }
  });

  // 中心菱形定位星标与四向指路箭头
  const starR = 9 + Math.round(2 * pulse);
  for (let d = -starR; d <= starR; d++) {
    const k = 1 - Math.abs(d) / (starR + 1);
    p.dot(d, 0, Math.abs(d) <= 2 ? WHITE : GOLD_HI, 0.55 + 0.45 * k);
    p.dot(0, d, Math.abs(d) <= 2 ? WHITE : GOLD_HI, 0.55 + 0.45 * k);
  }
  for (let i = 0; i < 4; i++) {
    const a = -rot + (i * TAU) / 4;
    const cx = Math.cos(a) * (OUTER_RADIUS - 7);
    const cy = Math.sin(a) * (OUTER_RADIUS - 7);
    p.dot(cx, cy, WHITE, 0.95);
    p.dot(cx + Math.cos(a) * 1.8, cy + Math.sin(a) * 1.8, GOLD_MID, 0.85);
    p.dot(cx - Math.cos(a) * 1.8, cy - Math.sin(a) * 1.8, CYAN_HI, 0.85);
  }
}
