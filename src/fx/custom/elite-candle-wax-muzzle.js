import { Rng, clamp, ease, fit, lerp } from "../../core/index.js";

export const meta = {
  name: "活蜡烛热蜡喷口",
  desc: "滚烫橙金熔蜡短促溅射，适合热蜡连射逐发口效。",
  tags: ["custom", "enemy", "fire", "muzzle", "one-shot"],
  size: [40, 40],
  origin: [8, 20],
  duration: 0.22,
  fps: 24,
  loop: false,
  bg: "dark",
  options: {
    palette: ["#be4a2f", "#f77622", "#feae34", "#fee761", "#ead4aa", "#ffffff"],
    seed: 102,
  },
};

export function draw(p, t, o) {
  const c = fit(o.palette, 6);
  const u = clamp(t / meta.duration);
  const r = new Rng(o.seed);

  if (u < 0.5) {
    const f = 1 - u / 0.5;
    p.circle(4, 0, 2 + 3 * f, c[2]);
    p.circle(4, 0, 1 + 1.5 * f, c[5]);
  }

  for (let i = 0; i < 8; i++) {
    const a = r.range(-0.42, 0.42);
    const d = lerp(3, r.range(14, 26), ease.outCubic(u));
    const x = 2 + Math.cos(a) * d;
    const y = Math.sin(a) * d;
    const sz = u < 0.45 ? 1.6 : 1.0;
    p.circle(x, y, sz, i % 2 === 0 ? c[3] : c[4]);
    p.px(x - Math.cos(a) * 2, y - Math.sin(a) * 2, c[1]);
  }
}
