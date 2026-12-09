import { drawHazardWarningRing } from "./_hazard-warning.js";

// 对应冷冻罐 FreezeRadius = 2.0（16 PPU 下半径 32 px，画布 68×68）
export const meta = {
  name: "危险物·冰冻预警环",
  desc: "冷冻罐引爆前贴地范围预警环（2.0 格精确半径，冰蓝脉冲，无缝循环）。",
  tags: ["custom", "hazard", "warning", "telegraph", "freeze", "loop"],
  size: [68, 68],
  origin: [34, 34],
  duration: 0.35,
  loop: true,
  fps: 20,
  bg: "dark",
  options: {
    palette: ["#262b44", "#124e89", "#0099db", "#2ce8f5", "#c0cbdc", "#ffffff"],
    seed: 502,
  },
};

export function draw(p, t, options) {
  drawHazardWarningRing(p, t, meta.duration, 32, options.palette);
}
