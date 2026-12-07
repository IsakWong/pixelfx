import { Rng, band, clamp, ease, fit, lerp, seg, star, TAU } from "../../core/index.js";

export const meta = {
  name: "占星水晶星轨爆裂",
  desc: "青白十字星芒沿地面爆开，伴随星尘碎晶与冷蓝冲击环。",
  tags: ["custom", "enemy", "crystal", "impact", "one-shot"],
  size: [64, 56],
  origin: [32, 30],
  duration: 0.36,
  fps: 24,
  loop: false,
  bg: "dark",
  options: {
    palette: ["#262b44", "#124e89", "#0099db", "#2ce8f5", "#c0cbdc", "#ffffff"],
    seed: 104,
  },
};

export function draw(p, t, o) {
  const c = fit(o.palette, 6);
  const u = clamp(t / meta.duration);

  // 地面椭圆星环
  if (u < 0.78) {
    const p1 = seg(u, 0, 0.78);
    band(p, 0, 2, lerp(6, 26, ease.outQuart(p1)), 0.65, lerp(2.2, 0.9, p1), 1,
      p1 < 0.4 ? [c[2], c[3], c[5]] : [c[1], c[2], c[3]],
      a => Math.cos(a * 6) > -0.75);
  }

  // 十字星芒闪爆
  if (u < 0.55) {
    const f = 1 - ease.inQuad(u / 0.55);
    p.poly(star(0, 0, 2 + 2.5 * f, 8 + 16 * f, 4, 0), c[2]);
    p.poly(star(0, 0, 1.5 + 1.5 * f, 5 + 11 * f, 4, 0), c[3]);
    p.poly(star(0, 0, 1 + f, 3 + 6 * f, 4, 0), c[5]);
  }

  // 四散星尘
  const r = new Rng(o.seed);
  for (let i = 0; i < 12; i++) {
    const a = (TAU * i) / 12 + r.range(-0.2, 0.2);
    const d = lerp(4, r.range(16, 28), ease.outCubic(u));
    const x = Math.cos(a) * d;
    const y = Math.sin(a) * d * 0.68 - Math.sin(Math.PI * u) * 8;
    p.px(x, y, u < 0.45 ? c[5] : c[3]);
    if (u < 0.5) p.px(x - Math.cos(a) * 1.5, y + 1, c[2]);
  }
}
