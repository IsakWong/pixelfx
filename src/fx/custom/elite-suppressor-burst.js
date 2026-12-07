import { Rng, band, clamp, ease, fit, lerp, seg, star } from "../../core/index.js";

export const meta = {
  name: "持续压制重炮齐射",
  desc: "橙红高压炮口震荡与冲环，用于封路弹墙齐射与近防迫击爆点。",
  tags: ["custom", "enemy", "fire", "impact", "one-shot"],
  size: [56, 48],
  origin: [28, 24],
  duration: 0.34,
  fps: 24,
  loop: false,
  bg: "dark",
  options: {
    palette: ["#3e2731", "#a22633", "#e43b44", "#f77622", "#feae34", "#fee761", "#ffffff"],
    seed: 111,
  },
};

export function draw(p, t, o) {
  const c = fit(o.palette, 7);
  const u = clamp(t / meta.duration);

  band(p, 0, 2, lerp(6, 25, ease.outQuart(u)), 0.68, lerp(3.0, 1.0, u), 1,
    u < 0.45 ? [c[2], c[3], c[5]] : [c[1], c[2], c[3]]);

  if (u < 0.45) {
    const f = 1 - u / 0.45;
    p.poly(star(0, 0, 2.5 + 2 * f, 7 + 10 * f, 6, u * 2), c[4]);
    p.poly(star(0, 0, 1.2 + f, 4 + 5 * f, 6, u * 2), c[6]);
  }

  const r = new Rng(o.seed);
  for (let i = 0; i < 10; i++) {
    const a = r.range(0, Math.PI * 2);
    const d = lerp(4, r.range(14, 26), ease.outCubic(u));
    p.px(Math.cos(a) * d, Math.sin(a) * d * 0.68, u < 0.5 ? c[5] : c[2]);
  }
}
