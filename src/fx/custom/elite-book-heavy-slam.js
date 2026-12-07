import { Rng, clamp, ease, fit, lerp, seg } from "../../core/index.js";

export const meta = {
  name: "魔法书合书重拍",
  desc: "宽幅矩形冲击波向前拍出，羊皮书页与黄铜火花四散飞溅。",
  tags: ["custom", "enemy", "melee", "book", "one-shot"],
  size: [64, 56],
  origin: [10, 28],
  duration: 0.34,
  fps: 24,
  loop: false,
  bg: "dark",
  options: {
    palette: ["#265c42", "#3e8948", "#b86f50", "#e4a672", "#ead4aa", "#feae34", "#ffffff"],
    seed: 103,
  },
};

export function draw(p, t, o) {
  const c = fit(o.palette, 7);
  const u = clamp(t / meta.duration);
  const surge = ease.outQuart(seg(u, 0, 0.55));
  const fade = 1 - ease.inQuad(seg(u, 0.35, 1));

  // 矩形前方压迫重拍波
  if (fade > 0.05) {
    const xFront = lerp(12, 46, surge);
    const halfH = lerp(12, 22, surge);
    const thick = Math.max(2, lerp(10, 2, u));
    p.poly([
      [xFront - thick, -halfH],
      [xFront, -halfH + 2],
      [xFront, halfH - 2],
      [xFront - thick, halfH],
    ], c[0]);
    p.poly([
      [xFront - thick * 0.65, -halfH + 2],
      [xFront, -halfH + 3],
      [xFront, halfH - 3],
      [xFront - thick * 0.65, halfH - 2],
    ], c[u < 0.35 ? 5 : 3]);
    p.line(xFront, -halfH + 3, xFront, halfH - 3, c[6]);
  }

  // 飞溅书页碎片 + 黄铜星火
  const r = new Rng(o.seed);
  for (let i = 0; i < 12; i++) {
    const start = r.range(0.0, 0.14);
    const age = seg(u, start, start + r.range(0.5, 0.85));
    if (age <= 0 || age >= 1) continue;
    const x = lerp(8, r.range(26, 52), ease.outCubic(age));
    const y = lerp(r.range(-10, 10), r.range(-24, 24), ease.outQuad(age));
    if (i < 7) {
      // 羊皮小书页片
      p.poly([[x - 2, y - 1], [x + 2, y - 2], [x + 2, y + 1], [x - 1, y + 2]], age < 0.5 ? c[4] : c[3]);
    } else {
      p.px(x, y, age < 0.4 ? c[6] : c[5]);
    }
  }
}
