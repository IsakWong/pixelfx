import { drawHazardWarningRing } from "./_hazard-warning.js";

// 对应爆炸桶 ExplosionRadius = 2.5（16 PPU 下半径 40 px，画布 84×84）
export const meta = {
  name: "危险物·爆炸预警环",
  desc: "爆炸桶引爆前贴地范围预警环（2.5 格精确半径，红橙脉冲，无缝循环）。",
  tags: ["custom", "hazard", "warning", "telegraph", "explosion", "loop"],
  size: [84, 84],
  origin: [42, 42],
  duration: 0.35,
  loop: true,
  fps: 20,
  bg: "dark",
  options: {
    palette: ["#3e2731", "#a22633", "#e43b44", "#f77622", "#fee761", "#ffffff"],
    seed: 501,
  },
};

export function draw(p, t, options) {
  drawHazardWarningRing(p, t, meta.duration, 40, options.palette);
}
