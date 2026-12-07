import { clamp } from "../../core/index.js";
import { drawLantern, lanternBase } from "./_lantern.js";

export const meta = {
  ...lanternBase,
  name: "唤灵提灯·死亡",
  desc: "灵火炸散，黄铜灯框失力坠地碎裂。",
  duration: 0.65,
  fps: 12,
  loop: false,
};

export function draw(p, t, o) {
  const u = clamp(t / meta.duration);
  drawLantern(p, o, {
    collapsed: Math.max(0.02, u),
    t,
  });
}
