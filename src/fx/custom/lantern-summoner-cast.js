import { TAU, clamp, lerp } from "../../core/index.js";
import { drawLantern, lanternBase } from "./_lantern.js";

export const meta = {
  ...lanternBase,
  name: "唤灵提灯·召灵蓄势",
  desc: "提灯抬升悬停，灵火暴涨并浮现环绕紫青符光。",
  duration: 0.8,
  fps: 10,
  loop: true,
};

export function draw(p, t, o) {
  const u = clamp(t / meta.duration);
  drawLantern(p, o, {
    bob: -3.5 + Math.sin(u * TAU * 2) * 0.8,
    tilt: Math.sin(u * TAU * 2) * 0.5,
    flamePower: lerp(1.15, 1.5, Math.abs(Math.sin(u * Math.PI))),
    castSpin: u * TAU,
    castGlow: 0.85,
    squash: 1.05,
    t,
  });
}
