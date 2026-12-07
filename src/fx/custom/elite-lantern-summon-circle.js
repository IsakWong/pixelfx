import { Rng, TAU, band, clamp, ease, fit, lerp, seg, star } from "../../core/index.js";

export const meta = {
  name: "唤灵提灯·召唤阵爆发",
  desc: "紫青双色地面符文阵骤然展开，中心升起青白灵火光柱召唤友军。",
  tags: ["custom", "enemy", "summon", "lantern", "one-shot"],
  size: [64, 56],
  origin: [32, 34],
  duration: 0.44,
  fps: 24,
  loop: false,
  bg: "dark",
  options: {
    palette: ["#262b44", "#68386c", "#b55088", "#0099db", "#2ce8f5", "#c0cbdc", "#ffffff"],
    seed: 121,
  },
};

export function draw(p, t, o) {
  const c = fit(o.palette, 7);
  const u = clamp(t / meta.duration);

  // 地面紫青双环符阵
  const rOut = lerp(7, 26, ease.outQuart(u));
  band(p, 0, 2, rOut, 0.58, lerp(2.8, 1.0, u), 1, u < 0.5 ? [c[1], c[2], c[4]] : [c[0], c[1], c[2]]);
  if (u < 0.8) {
    const pIn = seg(u, 0, 0.8);
    band(p, 0, 2, lerp(4, 17, ease.outCubic(pIn)), 0.58, 1.4, 1, [c[3], c[4], c[6]]);
  }

  // 中心升腾灵火柱
  if (u < 0.58) {
    const f = 1 - ease.inQuad(u / 0.58);
    const colH = lerp(8, 28, ease.outCubic(seg(u, 0, 0.25))) * f;
    const colW = lerp(1.5, 6.5, f);
    p.poly([[-colW, 2], [-colW * 0.5, 2 - colH], [colW * 0.5, 2 - colH], [colW, 2]], c[3]);
    p.poly([[-colW * 0.55, 2], [-colW * 0.25, 2 - colH * 0.9], [colW * 0.25, 2 - colH * 0.9], [colW * 0.55, 2]], c[4]);
    p.line(0, 2, 0, 2 - colH * 0.85, c[6]);
  }

  // 升腾符光粒子
  const r = new Rng(o.seed);
  for (let i = 0; i < 10; i++) {
    const a = (TAU * i) / 10 + u * 2.0;
    const d = lerp(4, r.range(12, 22), ease.outCubic(u));
    const x = Math.cos(a) * d;
    const y = 2 + Math.sin(a) * d * 0.55 - u * r.range(14, 26);
    p.px(x, y, i % 2 === 0 ? c[4] : c[2]);
    if (u < 0.45 && i % 3 === 0) p.poly(star(x, y, 0.8, 2.2, 4, a), c[6]);
  }
}
