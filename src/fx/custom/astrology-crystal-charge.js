import { ease, fit } from "../../core/index.js";

const duration = 1.2;
const fps = 10;

// 对应占星水晶 Cast 的 12 帧。画布原点与角色的 unity:pivot 对齐。
const liftByFrame = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 4, 3];
const motes = [
  { start: 0.0, end: 0.66, angle: 3.12, turn: 0.52, reach: 13.2 },
  { start: 0.0, end: 0.76, angle: 0.38, turn: -0.93, reach: 13.0 },
  { start: 0.16, end: 0.93, angle: 2.18, turn: 0.78, reach: 13.5 },
  { start: 0.28, end: 1.07, angle: 5.46, turn: -0.52, reach: 12.5 },
  { start: 0.46, end: 1.19, angle: 0.95, turn: -0.62, reach: 13.1 },
];

export const meta = {
  name: "占星水晶蓄力",
  desc: "蓝白光屑绕悬浮晶体向内收束，蓄满时晶面亮起星芒。",
  tags: ["charge", "enemy", "crystal", "cast", "magic"],
  size: [32, 40],
  origin: [15, 31],
  duration,
  loop: false,
  fps,
  bg: "dark",
  options: {
    palette: ["#3a4466", "#124e89", "#0099db", "#2ce8f5", "#c0cbdc", "#ffffff"],
  },
};

function motePosition(mote, progress, centerY) {
  const approach = progress < 0 ? progress * 0.65 : ease.inQuad(progress);
  const angle = mote.angle + mote.turn * progress;
  const radius = mote.reach + (2.5 - mote.reach) * approach;
  return [Math.round(1 + Math.cos(angle) * radius), Math.round(centerY + Math.sin(angle) * radius * 0.82)];
}

export function draw(p, t, options) {
  if (t < 0 || t >= duration) return;

  const colors = fit(options.palette, 6);
  const frame = Math.min(liftByFrame.length - 1, Math.floor(t * fps + 1e-7));
  const lift = liftByFrame[frame];
  const centerY = -16 - lift;

  for (const mote of motes) {
    if (t < mote.start || t >= mote.end) continue;
    const progress = (t - mote.start) / (mote.end - mote.start);
    const [x, y] = motePosition(mote, progress, centerY);
    const [tailX, tailY] = motePosition(mote, progress - 0.23, centerY);
    p.line(tailX, tailY, x, y, colors[progress < 0.15 ? 0 : progress < 0.45 ? 1 : 2]);
    p.px(x, y, colors[progress < 0.27 ? 2 : progress < 0.7 ? 3 : 4]);
  }

  // 晶棱由一点微光伸展成短星芒，最亮的像素留在释放前。
  if (frame < 5) return;
  const crestX = -4;
  const crestY = -23 - lift;
  const arms = frame < 7 ? 0 : frame < 9 ? 1 : frame === 10 ? 3 : 2;
  if (arms > 0) {
    p.line(crestX - arms, crestY, crestX + arms + 1, crestY, colors[3]);
    p.line(crestX, crestY - arms, crestX, crestY + arms, colors[4]);
  }
  p.px(crestX, crestY, colors[frame < 9 ? 4 : 5]);
  if (frame >= 9) {
    p.px(crestX + 1, crestY, colors[frame === 10 ? 5 : 4]);
    p.px(crestX + 6, crestY + 4, colors[3]);
  }
}
