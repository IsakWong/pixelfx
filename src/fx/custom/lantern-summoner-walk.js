import { TAU } from "../../core/index.js";
import { drawLantern, lanternBase } from "./_lantern.js";

export const meta = {
  ...lanternBase,
  name: "唤灵提灯·飘行",
  desc: "提灯微向前倾飘行，符纸流苏顺气流后摆。",
  duration: 0.6,
  fps: 10,
  loop: true,
};

export function draw(p, t, o) {
  const phase = (t / meta.duration) * TAU;
  drawLantern(p, o, {
    bob: Math.sin(phase) * 1.5 - 1.0,
    tilt: 1.8 + Math.sin(phase) * 0.5,
    flamePower: 1.05,
    t,
  });
}
