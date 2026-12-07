import { ease, fit, rand, seg } from "../../core/index.js";
import { drawSealCore, drawSealHalf, lockPalette, sealCanvas, sealY } from "./_door-seal.js";

export const meta = {
  ...sealCanvas,
  name: "走廊门封印 · 锁定",
  desc: "两枚赤红符文向门缝收拢，白色芯光一闪后接入常驻封印。",
  tags: ["door", "seal", "lock", "custom"],
  duration: 0.375,
  loop: false,
  options: { palette: lockPalette, seed: 11 },
};

export function draw(p, t, o) {
  if (t >= meta.duration) return;
  const colors = fit(o.palette, 5);
  const closed = 0.2;
  const gap = Math.round(7 * (1 - ease.inOutQuad(seg(t, 0, closed))));
  const flash = t >= closed && t < closed + 0.07;

  for (const side of [-1, 1]) {
    drawSealHalf(p, side, gap, sealY, colors, 1, flash);
    for (let i = 0; i < 3; i++) {
      const progress = seg(t, i * 0.026, closed);
      if (t < i * 0.026 || progress >= 1) continue;
      const x = side * Math.round(4 + (10 + rand(i, side, o.seed) * 3) * (1 - progress));
      const y = sealY + (i - 1) * 5;
      p.line(x, y, x + side * 2, y + i - 1, colors[1]);
      p.dot(x, y, colors[3]);
    }
  }

  if (t >= closed) drawSealCore(p, sealY, colors, flash);
  if (flash) {
    p.dot(0, sealY - 7, colors[3]);
    p.dot(0, sealY + 7, colors[3]);
  }
}
