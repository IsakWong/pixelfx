import { clamp, fit } from "../../core/index.js";
import { Grid } from "../critters/_lib.js";

export const character = {
  tags: ["custom", "critter", "ghost", "spirit", "16ppu", "world-master"],
  size: [32, 32],
  origin: [16, 29],
  bg: "ground",
  options: {
    // world-master.gpl 的冷灰色阶，从眼窝到布面高光。
    palette: ["#262b44", "#3a4466", "#5a6988", "#8b9bb4", "#c0cbdc", "#ffffff"],
    hover: 6,
    seed: 1,
  },
};

// 原生像素的布身。数字从 1 到 6 对应色阶，肩部以下的布褶随下摆一起移动。
const CLOTH = [
  "......34443......",
  "....345555543....",
  "...34566655543...",
  "...456665555543..",
  "..3456655555543..",
  "..4556555555543..",
  "..45555555555443.",
  "..45555555555443.",
  "..45555555555443.",
  "..45555555555443.",
  "..45555555554443.",
  "..45555555544443.",
  ".345555555444443.",
  ".345555444444443.",
  ".345555455544443.",
  ".345455445544443.",
  "34544554455445443",
  "34543554355445443",
  "34433544354434433",
  "343.3443.343.343.",
  ".3...33...3...3..",
];

const body = new Grid(-14, 0, 29, CLOTH.length + 1);

function drawCloth(wave, drag, colors) {
  for (let y = 0; y <= CLOTH.length; y++) {
    const slack = clamp((y - 12) / 7);
    const trail = Math.round(drag * slack);
    for (let x = 0; x < CLOTH[0].length; x++) {
      const lift = Math.round(Math.sin(wave - x * 0.45) * slack);
      const swatch = CLOTH[y - lift]?.[x];
      if (swatch && swatch !== ".") body.set(x - 8 + trail, y, colors[Number(swatch) - 1]);
    }
  }
}

function drawArms(wave, colors) {
  for (const side of [-1, 1]) {
    const y = 10 + Math.round(Math.sin(wave + side * 1.3));
    body.line(side * 6, y, side * 8, y, colors[3]);
    body.line(side * 6, y + 1, side * 9, y + 1, colors[side < 0 ? 4 : 3]);
    body.line(side * 7, y + 2, side * 9, y + 2, colors[3]);
    body.line(side * 7, y + 3, side * 8, y + 3, colors[2]);
  }
}

function drawFace({ look = 0, blink, wince, mouthOpen }, colors) {
  for (const offset of [-3, 2]) {
    const eye = offset + look;
    if (wince) {
      const inner = eye + (offset < 0 ? 1 : -1);
      body.line(eye, 8, inner, 9, colors[1]);
      body.set(eye, 10, colors[2]);
    } else if (blink) {
      body.line(eye, 9, eye + 1, 9, colors[1]);
    } else {
      body.set(eye, 7, colors[2]);
      body.line(eye, 8, eye, 9, colors[0]);
      body.set(eye + 1, 8, colors[3]);
    }
  }
  body.set(look, 11, colors[1]);
  if (mouthOpen) body.set(look, 12, colors[2]);
}

// hem 是裙摆相对地面锚点的高度，lean 是头顶相对裙摆的水平偏移（像素）。
// 按目标像素中心取原画颜色，挤压、拉伸和前倾都能保住布身的连续轮廓。
export function drawGhost(p, o, pose) {
  const { x = 0, hem, wave = 0, drag = 0, sx = 1, sy = 1, lean = 0 } = pose;
  const colors = fit(o.palette, 6);
  const cloth = pose.flash ? [colors[0], colors[2], colors[3], colors[4], colors[5], colors[5]] : colors;
  body.clear();
  drawArms(wave, cloth);
  drawCloth(wave, drag, cloth);
  if (pose.face !== false) drawFace(pose, colors);
  const height = CLOTH.length - 1;
  const top = Math.round(hem - height * sy);
  const radius = Math.ceil(14 * sx + Math.abs(lean));
  p.shade(x - radius, top, x + radius, top + Math.ceil(body.h * sy), (px, py) => {
    const row = (py - top) / sy;
    // 圆顶和眼睛一起前探，主要形变留给肩部以下的布料。
    const headOffset = lean * (1 - clamp((row - 9) / (height - 9)));
    return body.get((px - x - headOffset) / sx, row);
  });
}

// 一次性动作显式给出最后一张原画。Hit 回到待机，Die 留一张透明帧。
export function oneShot(count) {
  const fps = 24;
  return { fps, duration: count / fps, loop: false, frameTicks: Array(count).fill(1) };
}

export const frameAt = (time, fps) => Math.floor(time * fps + 1e-7);
