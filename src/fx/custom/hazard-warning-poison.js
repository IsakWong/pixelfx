import { drawHazardWarningRing } from "./_hazard-warning.js";

// 对应毒气桶 CloudRadius = 3.0（16 PPU 下半径 48 px，画布 100×100）
export const meta = {
  name: "危险物·毒雾预警环",
  desc: "毒气爆炸木桶引爆前贴地范围预警环（3.0 格精确半径，毒绿脉冲，无缝循环）。",
  tags: ["custom", "hazard", "warning", "telegraph", "poison", "loop"],
  size: [100, 100],
  origin: [50, 50],
  duration: 0.35,
  loop: true,
  fps: 20,
  bg: "dark",
  options: {
    palette: ["#193c3e", "#265c42", "#3e8948", "#63c74d", "#fee761", "#ffffff"],
    seed: 503,
  },
};

export function draw(p, t, options) {
  drawHazardWarningRing(p, t, meta.duration, 48, options.palette);
}
