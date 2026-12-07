import { Rng, clamp, ease, fit, lerp, star } from "../../core/index.js";

export const meta = {
  name: "活蜡烛交错燃焰",
  desc: "暖金橙火焰呈扇面喷涌，外缘甩出细碎火星，适合交错双扇枪口爆发。",
  tags: ["custom", "enemy", "fire", "muzzle", "one-shot"],
  size: [48, 48],
  origin: [10, 24],
  duration: 0.30,
  fps: 24,
  loop: false,
  bg: "dark",
  options: {
    palette: ["#733e39", "#be4a2f", "#f77622", "#feae34", "#fee761", "#ffffff"],
    seed: 101,
  },
};

export function draw(p, t, o) {
  const c = fit(o.palette, 6);
  const u = clamp(t / meta.duration);
  const fade = 1 - ease.inQuad(u);
  const reach = lerp(6, 26, ease.outCubic(u));

  // 核心星芒
  if (u < 0.45) {
    const f = 1 - u / 0.45;
    p.poly(star(2, 0, 2 + 2 * f, 6 + 6 * f, 4, 0), c[3]);
    p.poly(star(2, 0, 1 + f, 4 + 3 * f, 4, 0), c[5]);
  }

  // 三瓣暖焰扇舌（向右展开）
  const angles = [-0.52, -0.24, 0, 0.24, 0.52];
  for (let i = 0; i < angles.length; i++) {
    const a = angles[i];
    const len = reach * (i === 2 ? 1.0 : (i === 1 || i === 3 ? 0.86 : 0.72));
    const x1 = Math.cos(a) * len;
    const y1 = Math.sin(a) * len;
    const w = lerp(4.2, 1.0, u);
    const nx = -Math.sin(a) * w;
    const ny = Math.cos(a) * w;
    p.poly([[2, 0], [x1 * 0.55 + nx, y1 * 0.55 + ny], [x1, y1], [x1 * 0.55 - nx, y1 * 0.55 - ny]], c[u < 0.4 ? 2 : 1]);
    p.line(2, 0, x1 * 0.8, y1 * 0.8, c[u < 0.35 ? 4 : 3]);
  }

  // 飞散火星
  const r = new Rng(o.seed);
  for (let i = 0; i < 10; i++) {
    const a = r.range(-0.68, 0.68);
    const d = lerp(4, r.range(18, 34), ease.outCubic(u));
    const x = Math.cos(a) * d;
    const y = Math.sin(a) * d;
    if (fade > 0.15) p.px(x, y, fade > 0.55 ? c[4] : c[2]);
  }
}
