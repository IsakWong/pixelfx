import { fit, TAU } from "../../core/index.js";

// 营地世界母盘。池沿、立柱与四叶草保持静止，水流单独成层。
const ramp = {
  d: "#3a4466", s: "#5a6988", m: "#8b9bb4", l: "#c0cbdc", w: "#ffffff",
  b: "#124e89", a: "#0099db", c: "#2ce8f5",
  p: "#193c3e", f: "#265c42", g: "#3e8948", v: "#63c74d",
  r: "#b86f50", o: "#feae34", y: "#fee761",
};
const fps = 12.5, count = 24;
export const meta = {
  name: "营地 · 四叶草许愿喷泉",
  desc: "四叶草石柱两侧涌出弧形水流，落进浅池，水珠在池沿内散开。",
  tags: ["custom", "water", "fountain", "ambient", "loop"],
  size: [40, 48], origin: [20, 30], pixelsPerUnit: 16,
  duration: count / fps, fps, loop: true, bg: "ground",
  options: { palette: Object.values(ramp) },
};

function brush(p, o) {
  const colors = fit(o.palette, meta.options.palette.length);
  const ink = Object.fromEntries(Object.keys(ramp).map((k, i) => [k, colors[i]]));
  return (x, y, c) => p.px(Math.round(x) - meta.origin[0], Math.round(y) - meta.origin[1], ink[c]);
}

// 水面在地面上方，前沿露出一层石砖。左右斜角用相同的阶梯裁切。
export function drawBasin(p, t, o) {
  const dot = brush(p, o);
  for (let y = 20; y <= 42; y++) {
    for (let x = 2; x <= 37; x++) {
      const u = Math.min(x, 39 - x) - 2;
      const bevel = [4, 3, 2, 1, 1][u] ?? 0;
      const front = 37 - bevel;
      if (y < 20 + bevel || y > front + 5) continue;
      let c = x < 20 ? "l" : "m";
      if (y === 20 + bevel || y === front) c = x < 27 ? "w" : "l";
      if (u < 2 && y > 23) c = x < 20 ? "m" : "s";
      if (y > front) {
        c = u < 4 || y === front + 5 ? "d" : "s";
        if (y === front + 1 && u >= 4) c = "m";
      }
      if (u >= 4 && y >= 23 && y <= 34 && (u > 5 || (y >= 25 && y <= 32))) {
        c = y < 26 || u === 4 ? "b" : "a";
      }
      if ((u === 9 || u === 16) && (y <= 22 || y >= 36)) c = y >= 38 ? "d" : "s";
      if (u < 4 && y === 28) c = "s";
      dot(x, y, c);
    }
  }
  for (const [x, y, line] of [
    [10, 21, "lm"], [23, 21, "ll"], [12, 35, "wwll"], [26, 36, "ll"],
    [17, 37, "slyyls"], [18, 38, "yvor"], [18, 39, "ogfr"], [19, 40, "or"],
  ]) for (let i = 0; i < line.length; i++) dot(x + i, y, line[i]);
}

const clover = [
  "..vvvv....vvgg..",
  ".vvyvvv..vvvvgf.",
  "vvvvgvvggvvgvgff",
  "vvggvgvggvgvggff",
  ".vgggggffggggff.",
  "..ggffoyyoffff..",
  "..ffggywyoffff..",
  ".vvggggoorvgggf.",
  "vvyvvggffgvvgggf",
  "vvvgvgfppgvgvgff",
  ".vggggf..fggggf.",
  "..gfff....ffff..",
];
const pedestal = [
  "...lmms...", "..wllllms.", ".lyooooors", ".mrrrrrrds", "..smllms..",
  "..slmlms..", "..slmlms..", "..slmlms..", "..smllms..", ".lmlllmms.",
  "wllllllmms", "smmmmmsssd", ".bbbbbbbb.",
];
export function drawCarving(p, t, o) {
  const dot = brush(p, o);
  for (const [rows, x, y] of [[pedestal, 15, 17], [clover, 12, 6]]) {
    rows.forEach((line, j) => {
      for (let i = 0; i < line.length; i++) if (line[i] !== ".") dot(x + i, y + j, line[i]);
    });
  }
}

export function drawWater(p, t, o) {
  const dot = brush(p, o);
  const tick = Math.floor(t * fps + 1e-6) % count;
  const phase = tick * TAU / count;
  for (const side of [-1, 1]) {
    const q = tick + (side < 0 ? 0 : 5);
    const px = (r, y, c) => dot(side === 1 ? 20 + r : 19 - r, y, c);
    // 每个水珠沿抛物线下落。亮纹沿流向移动，弧顶随水压轻微起伏。
    const head = 37 + 2.3 * Math.sin(2 * phase + side);
    for (let i = 0; i < 40; i++) {
      const u = i / 40, k = (i - q * 3 + 126) % 18;
      const r = Math.round(5 + 5.5 * u);
      const y = Math.round(19 + 11 * u - head * u * (1 - u));
      if (u > .72 && k > 14) continue;
      if (u < .72) px(r, y + 1, "a");
      px(r, y, k < 5 ? "w" : "c");
    }
    // 近侧石唇间歇滴水，在水面留下向两侧展开的短弧。
    const drop = (q % 8) / 8;
    const height = 21 + 11 * drop * drop;
    px(5 + drop, height, "w");
    px(5 + drop, height + 1, "c");
    const ripple = Math.floor(drop * 4);
    px(6 - ripple, 32, "c");
    px(6 + ripple, 32, "c");
    if (ripple === 0) px(6, 32, "w");
    else for (let j = 1 - ripple; j < ripple; j++) px(6 + j, 33, "c");
    const f = (q % 6) / 6;
    px(10, 30, f < .5 ? "w" : "c");
    for (const sign of [-1, 1]) {
      px(10 + sign * (1 + f * 2), 30 + f, "c");
      if (f < .82) px(10 + sign * (1 + 2 * f), 29 - 9 * f * (1 - f), f < .5 ? "w" : "c");
    }
    const drift = Math.round(Math.sin(phase + side));
    for (let j = 0; j < 3; j++) px(2 + j + drift, 30, "b");
    if (q % 12 < 7) {
      px(1 + (q % 12) / 3, 31, "c");
      px(2 + (q % 12) / 3, 31, "c");
    }
    if (q % 12 < 4) px(12, 31, "w");
  }
}

export function draw(p, t, o) {
  drawBasin(p, t, o);
  drawCarving(p, t, o);
  drawWater(p, t, o);
}
