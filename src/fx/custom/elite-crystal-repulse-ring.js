import { band, clamp, ease, fit, lerp, seg, star, TAU } from "../../core/index.js";

export const meta = {
  name: "占星水晶星环斥力",
  desc: "贴身防卫展开的六芒星晶斥力环，青白冷光向外推开。",
  tags: ["custom", "enemy", "crystal", "ring", "one-shot"],
  size: [72, 56],
  origin: [36, 28],
  duration: 0.40,
  fps: 24,
  loop: false,
  bg: "dark",
  options: {
    palette: ["#262b44", "#124e89", "#0099db", "#2ce8f5", "#c0cbdc", "#ffffff"],
    seed: 105,
  },
};

export function draw(p, t, o) {
  const c = fit(o.palette, 6);
  const u = clamp(t / meta.duration);

  const r1 = lerp(8, 32, ease.outQuart(u));
  band(p, 0, 0, r1, 0.72, lerp(2.6, 1.0, u), 1, u < 0.45 ? [c[2], c[3], c[5]] : [c[1], c[2], c[3]]);

  if (u > 0.12 && u < 0.88) {
    const u2 = seg(u, 0.12, 0.88);
    band(p, 0, 0, lerp(5, 24, ease.outCubic(u2)), 0.72, 1.2, 1, [c[1], c[2], c[3]]);
  }

  // 6 颗环绕星芒节点
  for (let i = 0; i < 6; i++) {
    const a = (TAU * i) / 6 + u * 1.2;
    const x = Math.cos(a) * r1 * 0.92;
    const y = Math.sin(a) * r1 * 0.72 * 0.92;
    const s = lerp(3.5, 1.0, u);
    p.poly(star(x, y, s * 0.45, s, 4, a), u < 0.4 ? c[5] : c[3]);
  }
}
