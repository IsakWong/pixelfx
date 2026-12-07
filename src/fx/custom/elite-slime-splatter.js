import { Rng, band, clamp, ease, fit, lerp, seg, TAU } from "../../core/index.js";

export const meta = {
  name: "分裂精英粘液爆溅",
  desc: "暗红粘稠液滴与泡泡四散溅射，带出浓稠水花波纹。",
  tags: ["custom", "enemy", "slime", "impact", "one-shot"],
  size: [56, 48],
  origin: [28, 26],
  duration: 0.34,
  fps: 24,
  loop: false,
  bg: "dark",
  options: {
    palette: ["#3e2731", "#a22633", "#e43b44", "#f6757a", "#ead4aa", "#ffffff"],
    seed: 108,
  },
};

export function draw(p, t, o) {
  const c = fit(o.palette, 6);
  const u = clamp(t / meta.duration);

  // 粘液地环
  if (u < 0.8) {
    const p1 = seg(u, 0, 0.8);
    band(p, 0, 4, lerp(5, 22, ease.outCubic(p1)), 0.56, lerp(2.6, 1.0, p1), 1, [c[0], c[1], c[2]]);
  }

  // 飞溅粘液水滴
  const r = new Rng(o.seed);
  for (let i = 0; i < 12; i++) {
    const a = (TAU * i) / 12 + r.range(-0.22, 0.22);
    const d = lerp(4, r.range(14, 25), ease.outCubic(u));
    const x = Math.cos(a) * d;
    const arc = Math.sin(Math.PI * u) * r.range(7, 15);
    const y = Math.sin(a) * d * 0.55 - arc;
    const rad = lerp(2.4, 0.9, u);
    p.circle(x, y, rad, i % 3 === 0 ? c[3] : c[2]);
    if (rad > 1.3) p.px(x - 0.6, y - 0.6, c[5]);
  }
}
