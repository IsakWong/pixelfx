import { fit, TAU } from "../../core/index.js";
import { drawSealCore, drawSealHalf, lockPalette, sealCanvas, sealY } from "./_door-seal.js";

export const meta = {
  ...sealCanvas,
  name: "走廊门封印 · 持续",
  desc: "赤色封印贴在门缝，芯光缓慢脉动，两侧符文保持清晰。",
  tags: ["door", "seal", "locked", "custom"],
  duration: 1.5,
  loop: true,
  options: { palette: lockPalette, seed: 11 },
};

export function draw(p, t, o) {
  const colors = fit(o.palette, 5);
  const bright = Math.cos(t / meta.duration * TAU) < -0.45;
  drawSealHalf(p, -1, 0, sealY, colors);
  drawSealHalf(p, 1, 0, sealY, colors);
  drawSealCore(p, sealY, colors);
  if (bright) {
    p.dot(0, sealY - 6, colors[2]);
    p.dot(-5, sealY - 6, colors[3]);
    p.dot(5, sealY + 6, colors[3]);
  }
}
