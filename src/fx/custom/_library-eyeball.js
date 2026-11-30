// 巡书眼各动作共用 PixelFX 的眼球、书封和书签。
import { fit } from "../../core/index.js";
import { paintEyeball } from "../critters/eyeball.js";
import { Grid } from "../critters/_lib.js";

export const character = {
  size: [48, 48], origin: [24, 43], bg: "dark",
  options: {
    palette: ["#262b44", "#3e2731", "#c28569", "#e8b796", "#ead4aa", "#ffffff"],
    flesh: ["#3e2731", "#68386c", "#b55088", "#f6757a", "#e8b796"],
    iris: ["#193c3e", "#265c42", "#3e8948", "#63c74d", "#fee761"],
    brass: ["#733e39", "#b86f50", "#feae34", "#fee761"],
    focus: ["#193c3e", "#124e89", "#0099db", "#2ce8f5", "#ffffff"],
    seed: 1,
  },
};

export const rest = {
  x: 0, y: -24, gaze: [0, 0], blink: 0, pupil: 2.7,
  tailLength: 16, tailDrag: -2.83, tailWave: 3.6,
};

// 图库和 Aseprite 在相同的 24 Hz 采样点绘制；一次性动作的最后一张由原画决定。
export function poseTimeline(count, poseForFrame, { loop = false } = {}) {
  const fps = 24;
  const poses = Array.from({ length: count }, (_, frame) => poseForFrame(frame));
  return {
    timing: { fps, duration: count / fps, loop, frameTicks: Array(count).fill(1) },
    at(time) {
      const frame = Math.floor(time * fps + 1e-7);
      return poses[loop ? frame % count : frame];
    },
  };
}

// 包角是钉在左后侧的折面，右边紫色薄沿搭在原眼睑上，露出整个正面眼球。
const BINDING = [
  "...........kkk........",
  ".........kkvvvkk......",
  ".......kkmccmmvvkk....",
  ".....kkuacmmvvvvvvkk..",
  "...kkayummvvvvdvvvvvkk",
  "..kayuumvvdvvddd......",
  ".kyuudvvvvdvd.........",
  ".kaudvvvmvd...........",
  "kauuvvmmvd............",
  "kaudvvmvd.............",
  "kudvvmvd..............",
  "kdvvmvd...............",
  "kvvmvd................",
  "kvvvd.................",
  ".kvvd.................",
  ".kvvd.................",
  "..kvd.................",
  "..kvvd................",
  "...kud................",
  "....kd................",
];
const face = new Grid(-20, -18, 40, 37);
const ribbon = new Grid(-26, -45, 52, 50);

export function drawRibbon(p, o, pose) {
  const flesh = fit(o.flesh, 5), ink = fit(o.palette, 6)[0];
  ribbon.clear();
  // 沿曲线取法线画带子的两边，横甩或弯折时保持宽度。书签末端有真正的 V 口。
  const rootX = pose.x - 5 * (pose.sx ?? 1), rootY = pose.y + 8 * (pose.sy ?? 1);
  const length = pose.tailLength;
  if (length < 2) return;
  const left = [], right = [], ridge = [];
  for (let step = 0; step <= 12; step++) {
    const u = step / 12, a = u * Math.PI * 2;
    const x = rootX + pose.tailDrag * u + pose.tailWave * Math.sin(a) * u;
    const y = rootY + length * u;
    const dx = pose.tailDrag + pose.tailWave * (Math.sin(a) + a * Math.cos(a));
    const arc = Math.hypot(dx, length), nx = length / arc, ny = -dx / arc;
    const width = 1.2 + 0.85 * Math.cos(u * Math.PI) ** 2;
    left.push([x - nx * width, y - ny * width]);
    right.push([x + nx * width, y + ny * width]);
    ridge.push([x + nx * 0.15, y + ny * 0.15]);
  }
  const notch = ridge[10];
  ribbon.poly([...left, notch, ...right.reverse()], flesh[1]);
  ribbon.poly([...left, notch, ...ridge.slice(0, 10).reverse()], flesh[2]);
  for (let i = 3; i <= 9; i++) ribbon.line(...left[i - 1], ...left[i], flesh[3]);
  ribbon.outline(ink);
  ribbon.draw(p);
}

export function drawBody(p, o, pose) {
  const paper = fit(o.palette, 6), flesh = fit(o.flesh, 5), iris = fit(o.iris, 5), brass = fit(o.brass, 4);
  paintEyeball(face, paper, flesh, iris, 0, o.seed, {
    gaze: pose.gaze, pupil: pose.pupil,
    charge: pose.charge, chargedIris: pose.charge > 0 ? fit(o.focus, 5) : null,
    blink: pose.blink, irisRadius: 7.3, glint: [-2, -4], vein: flesh[2], fineVein: paper[3],
  });
  face.sprite(BINDING, {
    k: paper[0], d: flesh[0], v: flesh[1], m: flesh[2], c: flesh[3],
    u: brass[1], a: brass[2], y: brass[3],
  }, -16, -14);
  face.line(-10, 8, -7, 11, flesh[1]);
  face.line(-7, 11, -4, 12, flesh[2]);

  // 在目标像素中心反采样，挤压和前倾时轮廓依然连续。
  const sx = pose.sx ?? 1, sy = pose.sy ?? 1, tilt = pose.tilt ?? 0;
  const cx = Math.round(pose.x), cy = Math.round(pose.y);
  const halfWidth = Math.ceil(18 * sx + 16 * Math.abs(tilt)), halfHeight = Math.ceil(16 * sy);
  p.shade(cx - halfWidth, cy - halfHeight, cx + halfWidth, cy + halfHeight, (x, y) => {
    const localY = (y - cy) / sy;
    return face.get((x - cx - localY * tilt) / sx, localY);
  });
}
