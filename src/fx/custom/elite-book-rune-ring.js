import { band, clamp, ease, fit, lerp, seg, star, TAU } from "../../core/index.js";

export const meta = {
  name: "范围弹幕符文星阵",
  desc: "紫金双层旋转魔法阵光轮，双环错位星阵与旋页螺旋释放时的核心法阵。",
  tags: ["custom", "enemy", "arcane", "ring", "one-shot"],
  size: [72, 64],
  origin: [36, 32],
  duration: 0.44,
  fps: 24,
  loop: false,
  bg: "dark",
  options: {
    palette: ["#262b44", "#68386c", "#b55088", "#f6757a", "#feae34", "#fee761", "#ffffff"],
    seed: 110,
  },
};

export function draw(p, t, o) {
  const c = fit(o.palette, 7);
  const u = clamp(t / meta.duration);

  const outerR = lerp(10, 32, ease.outCubic(u));
  const innerR = lerp(6, 21, ease.outCubic(u));
  band(p, 0, 0, outerR, 0.82, lerp(2.2, 0.9, u), 1, u < 0.5 ? [c[1], c[2], c[3]] : [c[0], c[1], c[2]]);
  band(p, 0, 0, innerR, 0.82, lerp(1.8, 0.8, u), 1, [c[4], c[5], c[6]]);

  // 反向旋转的 8 符文节点
  for (let i = 0; i < 6; i++) {
    const a1 = (TAU * i) / 6 + u * 2.2;
    const x1 = Math.cos(a1) * outerR * 0.95;
    const y1 = Math.sin(a1) * outerR * 0.82 * 0.95;
    p.poly(star(x1, y1, 1.2, 3.2 * (1 - u * 0.5), 4, a1), c[5]);

    const a2 = (TAU * i) / 6 - u * 2.6 + Math.PI / 6;
    const x2 = Math.cos(a2) * innerR * 0.95;
    const y2 = Math.sin(a2) * innerR * 0.82 * 0.95;
    p.px(x2, y2, c[6]);
    p.px(x2 + 1, y2, c[3]);
  }
}
