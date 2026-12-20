import { clamp, ease, fit, TAU } from "../../core/index.js";
import { meta as bolt } from "./star-bolt.js";

export const meta = {
  name: "魔法星弹 · 碎芒",
  desc: "命中点的白金星芯急促绽开再收拢，斜向碎芒与两颗小星子向外飞散。",
  tags: ["custom", "light", "star", "impact", "one-shot"],
  size: [32, 32], origin: [16, 16], fps: 30, duration: 0.2, loop: false, bg: "dark",
  options: { palette: bolt.options.palette },
};

export function drawBack(p, t, o) {
  const [, gold, yellow, white] = fit(o.palette, 5);
  const u = clamp(t / meta.duration);
  if (u >= 0.99) return;
  for (let i = 0; i < 8; i++) {
    if (u >= 0.68 && i % 2) continue;
    const a = (i + 0.66) * TAU / 8;
    const d = 3 + (i % 2 ? 7 : 11) * ease.outCubic(u);
    const x = Math.cos(a), y = Math.sin(a) * 0.86;
    const len = Math.round(4 * Math.sin(Math.PI * u) * (1 - u));
    p.line(x * (d - len), y * (d - len), x * d, y * d, u < 0.5 ? yellow : gold);
    p.px(x * d, y * d, u < 0.72 ? white : yellow);
    if (i % 4 === 0 && u >= 0.28 && u <= 0.68) {
      p.line(x * d - 1, y * d, x * d + 1, y * d, yellow);
      p.line(x * d, y * d - 1, x * d, y * d + 1, yellow);
      p.px(x * d, y * d, white);
    }
  }
}

export function draw(p, t, o) {
  const [, gold, yellow, white] = fit(o.palette, 5);
  const u = clamp(t / meta.duration);
  if (u >= 2 / 3) return;
  const r = Math.max(1, Math.round(u < 1 / 6 ? 5 + 36 * u : 11 * (1 - (u - 1 / 6) * 2)));
  for (let y = -r; y <= r; y++) {
    const width = Math.round(r * Math.pow(1 - Math.pow(Math.abs(y) / r, 0.43), 2.35));
    for (let x = -width; x <= width; x++) {
      const d = Math.abs(x) + Math.abs(y);
      p.px(x, y, d < r * 0.55 ? white : d < r * 0.9 ? yellow : gold);
    }
  }
}
