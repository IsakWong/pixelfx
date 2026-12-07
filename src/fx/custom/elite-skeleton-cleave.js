import { Rng, clamp, ease, fit, lerp } from "../../core/index.js";

const HALF_ANGLE = Math.PI * 80 / 180;
const REACH = 30;

export const meta = {
  name: "亡灵骷髅回身骨斩",
  desc: "160度惨白骨刃宽弧斩击，刃尾拉出幽红骨火火星。",
  tags: ["custom", "enemy", "melee", "skeleton", "one-shot"],
  size: [64, 72],
  origin: [16, 36],
  duration: 0.30,
  fps: 24,
  loop: false,
  bg: "dark",
  options: {
    palette: ["#262b44", "#a22633", "#e43b44", "#8b9bb4", "#ead4aa", "#ffffff"],
    seed: 112,
  },
};

export function draw(p, t, o) {
  const c = fit(o.palette, 6);
  const head = lerp(-HALF_ANGLE + 0.55, HALF_ANGLE, ease.outCubic(clamp(t / 0.11)));
  const tail = lerp(-HALF_ANGLE, HALF_ANGLE - 0.08, ease.inQuad(clamp((t - 0.05) / 0.19)));
  const edge = 1 - clamp((t - 0.07) / 0.18);

  if (edge > 0) {
    p.arc(0, 0, REACH - 4, u => (1.5 + 4.5 * u) * edge, tail, head, c[1], edge);
    p.arc(0, 0, REACH - 2, u => (1.2 + 3.0 * u) * edge, tail, head, c[4], edge);
    p.arc(0, 0, REACH, 1.3, lerp(tail, head, 0.35), head, c[5], edge);
  }

  const r = new Rng(o.seed);
  for (let i = 0; i < 10; i++) {
    const along = (i + r.range(0, 0.6)) / 10;
    const angle = lerp(-HALF_ANGLE, HALF_ANGLE, along);
    const age = t - along * 0.08;
    const life = r.range(0.12, 0.20);
    if (age < 0 || age >= life) continue;
    const rad = REACH + age * r.range(16, 28);
    const x = Math.cos(angle) * rad;
    const y = Math.sin(angle) * rad;
    const fade = 1 - age / life;
    p.px(x, y, fade > 0.5 ? c[5] : c[2]);
    p.px(x - Math.cos(angle) * 1.5, y - Math.sin(angle) * 1.5, c[4]);
  }
}
