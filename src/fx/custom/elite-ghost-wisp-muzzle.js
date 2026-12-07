import { Rng, clamp, ease, fit, lerp } from "../../core/index.js";

export const meta = {
  name: "布单幽灵幽冥吐息",
  desc: "冷青鬼火口焰短促爆开，适合幽冥三连镖与幽幕横波发射反馈。",
  tags: ["custom", "enemy", "ghost", "muzzle", "one-shot"],
  size: [40, 40],
  origin: [8, 20],
  duration: 0.24,
  fps: 24,
  loop: false,
  bg: "dark",
  options: {
    palette: ["#262b44", "#124e89", "#0099db", "#2ce8f5", "#c0cbdc", "#ffffff"],
    seed: 107,
  },
};

export function draw(p, t, o) {
  const c = fit(o.palette, 6);
  const u = clamp(t / meta.duration);
  const reach = lerp(5, 22, ease.outCubic(u));

  if (u < 0.5) {
    const f = 1 - u / 0.5;
    p.circle(3, 0, 2 + 2.5 * f, c[3]);
    p.circle(3, 0, 1 + 1.2 * f, c[5]);
  }

  for (const a of [-0.45, 0, 0.45]) {
    const x = 3 + Math.cos(a) * reach;
    const y = Math.sin(a) * reach;
    p.line(3, 0, x, y, u < 0.4 ? c[3] : c[2]);
    p.px(x, y, c[5]);
  }

  const r = new Rng(o.seed);
  for (let i = 0; i < 6; i++) {
    const a = r.range(-0.6, 0.6);
    const d = lerp(4, r.range(12, 24), ease.outCubic(u));
    p.px(3 + Math.cos(a) * d, Math.sin(a) * d - u * 4, i % 2 === 0 ? c[4] : c[3]);
  }
}
