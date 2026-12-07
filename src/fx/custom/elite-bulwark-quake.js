import { Rng, band, clamp, ease, fit, lerp, seg, TAU } from "../../core/index.js";

export const meta = {
  name: "禁书锁镇封震地",
  desc: "厚重黄铜冲击环沿地面荡开，深灰碎石弹起并溅出金光。",
  tags: ["custom", "enemy", "bulwark", "quake", "one-shot"],
  size: [72, 56],
  origin: [36, 30],
  duration: 0.40,
  fps: 24,
  loop: false,
  bg: "dark",
  options: {
    palette: ["#262b44", "#733e39", "#b86f50", "#e4a672", "#feae34", "#fee761", "#ffffff"],
    seed: 109,
  },
};

export function draw(p, t, o) {
  const c = fit(o.palette, 7);
  const u = clamp(t / meta.duration);

  // 主黄铜冲击环
  const r1 = lerp(7, 33, ease.outQuart(u));
  band(p, 0, 2, r1, 0.62, lerp(3.2, 1.0, u), 1, u < 0.4 ? [c[2], c[4], c[6]] : [c[1], c[2], c[3]]);

  // 中心震击菱形闪光
  if (u < 0.35) {
    const f = 1 - u / 0.35;
    const rad = 5 + 8 * f;
    p.poly([[0, -rad * 0.6], [rad, 0], [0, rad * 0.6], [-rad, 0]], c[5]);
    p.poly([[0, -rad * 0.3], [rad * 0.5, 0], [0, rad * 0.3], [-rad * 0.5, 0]], c[6]);
  }

  // 弹起碎石与铜屑
  const r = new Rng(o.seed);
  for (let i = 0; i < 12; i++) {
    const a = (TAU * i) / 12 + r.range(-0.2, 0.2);
    const d = lerp(5, r.range(16, 30), ease.outCubic(u));
    const x = Math.cos(a) * d;
    const y = Math.sin(a) * d * 0.6 - Math.sin(Math.PI * u) * r.range(9, 18);
    p.poly([[x - 1.5, y - 1], [x + 1.5, y - 1], [x + 1, y + 1.5], [x - 1, y + 1.5]], i % 3 === 0 ? c[4] : c[2]);
    if (u < 0.5 && i % 2 === 0) p.px(x, y - 1, c[5]);
  }
}
