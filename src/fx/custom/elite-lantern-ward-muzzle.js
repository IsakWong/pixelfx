import { Rng, clamp, ease, fit, lerp, star } from "../../core/index.js";

export const meta = {
  name: "唤灵提灯·护身灯火",
  desc: "紫青灵火扇形口焰爆发，用于提灯飘撤后的三发护身弹。",
  tags: ["custom", "enemy", "lantern", "muzzle", "one-shot"],
  size: [44, 44],
  origin: [8, 22],
  duration: 0.26,
  fps: 24,
  loop: false,
  bg: "dark",
  options: {
    palette: ["#68386c", "#b55088", "#0099db", "#2ce8f5", "#c0cbdc", "#ffffff"],
    seed: 122,
  },
};

export function draw(p, t, o) {
  const c = fit(o.palette, 6);
  const u = clamp(t / meta.duration);
  const reach = lerp(5, 24, ease.outCubic(u));

  if (u < 0.48) {
    const f = 1 - u / 0.48;
    p.poly(star(3, 0, 1.5 + 1.5 * f, 5 + 5 * f, 4, 0), c[3]);
    p.poly(star(3, 0, 1, 3 + 2.5 * f, 4, 0), c[5]);
  }

  for (const a of [-0.42, 0, 0.42]) {
    const x = 3 + Math.cos(a) * reach;
    const y = Math.sin(a) * reach;
    p.line(3, 0, x, y, u < 0.45 ? c[3] : c[1]);
    p.px(x, y, c[5]);
  }

  const r = new Rng(o.seed);
  for (let i = 0; i < 8; i++) {
    const a = r.range(-0.62, 0.62);
    const d = lerp(4, r.range(13, 25), ease.outCubic(u));
    p.px(3 + Math.cos(a) * d, Math.sin(a) * d, i % 2 === 0 ? c[3] : c[1]);
  }
}
