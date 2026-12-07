import { TAU } from "../../core/index.js";
import { drawLantern, lanternBase } from "./_lantern.js";

export const meta = {
  ...lanternBase,
  name: "唤灵提灯·待机",
  desc: "黄铜唤灵提灯轻盈悬浮，内部青紫灵火与符纸流苏随风摇曳。",
  duration: 0.8,
  fps: 10,
  loop: true,
};

export function draw(p, t, o) {
  const phase = (t / meta.duration) * TAU;
  drawLantern(p, o, {
    bob: Math.sin(phase) * 2.0,
    tilt: Math.sin(phase * 0.5) * 0.6,
    flamePower: 1.0 + Math.sin(phase * 2) * 0.1,
    blink: t > 0.62 && t < 0.72,
    t,
  });
}
