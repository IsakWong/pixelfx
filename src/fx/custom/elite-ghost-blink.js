import { Rng, band, clamp, ease, fit, lerp, seg, TAU } from "../../core/index.js";

export const meta = {
  name: "布单幽灵鬼影闪现",
  desc: "冷青幽蓝魂雾向中心收束再炸散，带出数缕浮升鬼火。",
  tags: ["custom", "enemy", "ghost", "teleport", "one-shot"],
  size: [56, 56],
  origin: [28, 30],
  duration: 0.36,
  fps: 24,
  loop: false,
  bg: "dark",
  options: {
    palette: ["#181425", "#262b44", "#3a4466", "#0099db", "#2ce8f5", "#c0cbdc", "#ffffff"],
    seed: 106,
  },
};

export function draw(p, t, o) {
  const c = fit(o.palette, 7);
  const u = clamp(t / meta.duration);

  // 竖直幽魂裂闪
  if (u < 0.42) {
    const f = 1 - u / 0.42;
    const h = lerp(6, 22, f);
    const w = lerp(1, 7, f);
    p.poly([[0, -h], [w, 0], [0, h], [-w, 0]], c[4]);
    p.poly([[0, -h * 0.7], [w * 0.5, 0], [0, h * 0.7], [-w * 0.5, 0]], c[6]);
  }

  // 冷青鬼雾环
  if (u < 0.85) {
    const p1 = seg(u, 0, 0.85);
    band(p, 0, 4, lerp(5, 22, ease.outCubic(p1)), 0.58, lerp(2.2, 0.8, p1), 1,
      p1 < 0.4 ? [c[3], c[4], c[6]] : [c[2], c[3], c[4]]);
  }

  // 飘升鬼火粒子
  const r = new Rng(o.seed);
  for (let i = 0; i < 11; i++) {
    const a = (TAU * i) / 11 + r.range(-0.25, 0.25);
    const d = lerp(3, r.range(12, 22), ease.outCubic(u));
    const x = Math.cos(a) * d;
    const y = Math.sin(a) * d * 0.6 - u * r.range(10, 20);
    const rad = u < 0.45 ? 1.8 : 1.0;
    p.circle(x, y, rad, i % 3 === 0 ? c[5] : c[4]);
    p.px(x, y + 2, c[3]);
  }
}
