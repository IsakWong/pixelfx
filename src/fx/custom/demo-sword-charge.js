import { fit } from "../../core/index.js";

export const meta = {
  name: "短剑聚光蓄力",
  desc: "四道短火星沿剑刃向前聚拢，在刃尖留下短促闪光。",
  tags: ["charge", "weapon", "sword", "loop"],
  size: [24, 12],
  origin: [12, 6],
  duration: 0.6,
  loop: true,
  fps: 30,
  bg: "dark",
  options: {
    palette: ["#733e39", "#f77622", "#feae34", "#fee761", "#ffffff"],
  },
};

// 起点在刃两侧，终点逐道前移。错开起点，使火星持续向剑尖汇入。
const sparks = [
  [0.07, -8, -4, 0],
  [0.31, -6, 4, 3],
  [0.55, -2, -4, 6],
  [0.76, 1, 3, 7],
];

export function draw(p, t, options) {
  const colors = fit(options.palette, 5);
  const phase = ((t / meta.duration) % 1 + 1) % 1;

  for (const [delay, startX, startY, endX] of sparks) {
    const progress = (phase + delay) % 1;
    if (progress < 0.08 || progress >= 0.88) continue;

    const travel = progress * progress;
    const edge = Math.sign(startY);
    const x = Math.round(startX + (endX - startX) * travel);
    const y = Math.round(startY + (edge - startY) * travel);
    if (progress > 0.36 && progress < 0.73) {
      p.px(x - 1, y, colors[1]);
      if (Math.abs(y) < 3) p.px(x - 2, y + edge, colors[0]);
    }
    p.px(x, y, colors[progress < 0.26 ? 1 : progress < 0.63 ? 3 : 2]);
  }

  // 汇入刃口的一闪限制在几颗亮像素内，保留剑身剪影。
  if (phase >= 0.44 && phase < 0.68) {
    const step = Math.min(3, Math.floor((phase - 0.44) * 17));
    const x = 3 + step;
    p.px(x - 2, -1, colors[1]);
    p.px(x - 1, -1, colors[2]);
    p.px(x, -1, colors[3]);
    if (step === 2) {
      p.px(x, -1, colors[4]);
      p.px(x, -2, colors[3]);
    }
  }
}
