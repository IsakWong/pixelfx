import { ease, fit, rand, seg } from "../../core/index.js";
import { drawSealCore, drawSealHalf, sealCanvas, sealY, unlockPalette } from "./_door-seal.js";

export const meta = {
  ...sealCanvas,
  name: "走廊门封印 · 解锁",
  desc: "门缝闪出金色裂光，两枚符文分开，沿门扇散成金色余烬。",
  tags: ["door", "seal", "unlock", "custom"],
  duration: 0.5,
  loop: false,
  options: { palette: unlockPalette, seed: 17 },
};

export function draw(p, t, o) {
  if (t >= meta.duration) return;
  const colors = fit(o.palette, 5);
  const spread = ease.outCubic(seg(t, 0.045, 0.29));
  const gap = Math.round(8 * spread);
  const alpha = 1 - seg(t, 0.12, 0.31);
  for (const side of [-1, 1]) {
    drawSealHalf(p, side, gap, sealY - Math.round(spread * 2), colors, alpha, t < 0.08);
    for (let i = 0; i < 5; i++) {
      const born = 0.045 + i * 0.022;
      const life = i === 4 ? 0.475 - born : 0.18 + rand(i, side, o.seed, 1) * 0.15;
      if (t < born || t >= born + life) continue;
      const time = seg(t, born, born + life);
      const travel = ease.outCubic(time);
      const x = side * Math.round(2 + (8 + rand(i, side, o.seed, 2) * 7) * travel);
      const y = sealY + Math.round((i - 2) * 3 * travel + 3 * time ** 2 - 2);
      p.dot(x, y, colors[time < 0.26 ? 4 : time < 0.65 ? 3 : 1]);
      if (time < 0.38) p.dot(x - side, y, colors[2]);
    }
  }

  if (t < 0.09) {
    drawSealCore(p, sealY, colors, true);
    p.line(-2, sealY + 3, 2, sealY - 4, colors[4]);
  }
  if (t >= 0.09 && t < 0.22) {
    const arm = Math.round(5 * (1 - seg(t, 0.09, 0.22)));
    p.line(0, sealY - arm, 0, sealY + arm, colors[3]);
    p.dot(-2, sealY, colors[2]);
    p.dot(2, sealY, colors[2]);
  }
}
