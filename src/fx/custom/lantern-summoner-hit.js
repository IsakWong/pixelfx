import { clamp } from "../../core/index.js";
import { drawLantern, lanternBase } from "./_lantern.js";

export const meta = {
  ...lanternBase,
  name: "唤灵提灯·受击",
  desc: "提灯受击后仰亮闪并剧烈摇晃。",
  duration: 0.32,
  fps: 12,
  loop: false,
};

export function draw(p, t, o) {
  const u = clamp(t / meta.duration);
  drawLantern(p, o, {
    bob: -1.0,
    tilt: u < 0.5 ? -2.6 : 1.2,
    flamePower: 0.8,
    flash: u < 0.45,
    blink: true,
    squash: 0.9,
    t,
  });
}
