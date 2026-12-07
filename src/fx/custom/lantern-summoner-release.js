import { clamp, ease, lerp } from "../../core/index.js";
import { drawLantern, lanternBase } from "./_lantern.js";

export const meta = {
  ...lanternBase,
  name: "唤灵提灯·召灵释放",
  desc: "提灯顿震并爆闪青白灵光，将召唤阵投向地面。",
  duration: 0.45,
  fps: 12,
  loop: false,
};

export function draw(p, t, o) {
  const u = clamp(t / meta.duration);
  drawLantern(p, o, {
    bob: lerp(1.5, -1.0, ease.outCubic(u)),
    flamePower: lerp(1.6, 1.0, u),
    castSpin: u * 4.5,
    castGlow: 1 - u,
    flash: u < 0.35,
    squash: u < 0.3 ? 0.88 : 1.0,
    t,
  });
}
