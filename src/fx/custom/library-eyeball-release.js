import { fit } from "../../core/index.js";
import { character, drawBody, drawRibbon, poseTimeline, rest } from "./_library-eyeball.js";

const recoil = [1, 0.94, 0.62, 0.3, 0.08, 0];
const ribbonLag = [0, 0.58, 1, 0.74, 0.32, 0];
const irisGlow = [1, 0.72, 0.34, 0.12, 0, 0];
const motion = poseTimeline(recoil.length, frame => {
  const kick = recoil[frame], lag = ribbonLag[frame];
  return {
    ...rest, x: -0.8 - 2.1 * kick, y: rest.y - 0.75 - 0.65 * kick,
    sx: 1 - 0.08 * kick, sy: 1 + 0.035 * kick, tilt: 0.15 * kick,
    gaze: [3.5, -0.5], blink: 0.11 + 0.22 * kick, pupil: 1.75 + 0.55 * (1 - kick),
    charge: irisGlow[frame],
    tailLength: 14 - 1.8 * lag, tailDrag: -5.3 - 5.4 * lag, tailWave: 1.2 + 2.3 * lag,
  };
});

export const meta = {
  ...character, ...motion.timing, name: "Library Eyeball · Release",
  desc: "虹膜在出弹瞬间闪白，眼球后缩，书签慢一拍甩动后收回。",
  tags: ["eyeball", "character", "release", "recoil", "library", "custom"],
};

export function drawBack(p, t, o) {
  const pose = motion.at(t);
  if (pose) drawRibbon(p, o, pose);
}

export function draw(p, t, o) {
  const pose = motion.at(t);
  if (!pose) return;
  drawBody(p, o, pose);
  if (pose.charge < 0.7) return;

  const focus = fit(o.focus, 5);
  const x = Math.round(pose.x + pose.gaze[0] * pose.sx);
  const y = Math.round(pose.y + pose.gaze[1] * pose.sy);
  p.line(x - 1, y, x + 2, y, focus[3]);
  p.px(x, y, focus[4]);
  if (pose.charge === 1) p.px(x + 1, y, focus[4]);
}
