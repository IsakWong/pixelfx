import { fit } from "../../core/index.js";

// 火身固定约 4 像素宽，底部对齐。逐帧改变火舌与亮芯的位置。
const frames = [
  [
    "........",
    "....o...",
    "...ao...",
    "...aa...",
    "..oaao..",
    "..oyya..",
    "..raor..",
    "........",
  ],
  [
    "....o...",
    "....oa..",
    "...aao..",
    "...ayo..",
    "..oayo..",
    "..oyao..",
    "..raor..",
    "........",
  ],
  [
    ".....o..",
    "....ao..",
    "....ao..",
    "...oao..",
    "..oayo..",
    "..oaya..",
    "..raor..",
    "........",
  ],
  [
    "........",
    ".....o..",
    "....ao..",
    "...oaa..",
    "..oayo..",
    "..oyao..",
    "..raor..",
    "........",
  ],
  [
    "........",
    "........",
    "....o...",
    "...ao...",
    "..oaoo..",
    "..oyao..",
    "..raor..",
    "........",
  ],
  [
    "........",
    "...o....",
    "...ao...",
    "..oao...",
    "..aayo..",
    "..oyao..",
    "..raor..",
    "........",
  ],
  [
    "..o.....",
    "..ao....",
    "..ao....",
    "..aao...",
    "..oyao..",
    "..oyya..",
    "..raor..",
    "........",
  ],
  [
    "...o....",
    "..oa....",
    "..ao....",
    "..aao...",
    "..ayoa..",
    "..oyao..",
    "..raor..",
    "........",
  ],
  [
    "........",
    "...o....",
    "..oao...",
    "..aao...",
    "..oayo..",
    "..oyya..",
    "..raor..",
    "........",
  ],
  [
    "........",
    "...o....",
    "...oa...",
    "...aao..",
    "..oayo..",
    "..oyao..",
    "..raor..",
    "........",
  ],
];

const fps = 12;
const swatches = "roay";

export const meta = {
  name: "燃烧火苗",
  desc: "原生四像素宽的循环火苗，用于燃烧附着粒子。",
  tags: ["custom", "fire", "burn", "flame", "particle", "loop"],
  size: [8, 8],
  origin: [4, 4],
  duration: frames.length / fps,
  loop: true,
  fps,
  bg: "dark",
  options: {
    palette: ["#be4a2f", "#f77622", "#feae34", "#fee761"],
  },
};

export function draw(p, t, o) {
  const colors = fit(o.palette, swatches.length);
  const frame = frames[Math.floor(t * fps + 1e-7) % frames.length];
  for (let y = 0; y < frame.length; y++) {
    for (let x = 0; x < frame[y].length; x++) {
      const colorIndex = swatches.indexOf(frame[y][x]);
      if (colorIndex >= 0) p.px(x - meta.origin[0], y - meta.origin[1], colors[colorIndex]);
    }
  }
}
