import { TAU } from "../../core/index.js";
import { curve } from "../critters/_lib.js";
import { character, drawBody, drawRibbon, poseTimeline, rest } from "./_library-eyeball.js";

const lids = [[13, 0], [15, 0.48], [16, 1], [17, 0.83], [19, 0.14], [20, 0]];
const motion = poseTimeline(24, frame => {
  const phase = TAU * frame / 24;
  const lift = (1 - Math.cos(phase)) / 2, sway = Math.sin(phase);
  return {
    ...rest, y: rest.y - 2 * lift, gaze: [0.55 * sway, -0.45 * lift],
    blink: curve(frame, lids), tailLength: rest.tailLength + 0.8 * sway,
    tailDrag: rest.tailDrag + 2.1 * sway - 1.6 * lift,
    tailWave: rest.tailWave - 1.3 * lift + 0.4 * Math.sin(2 * phase),
  };
}, { loop: true });

export const meta = {
  ...character, ...motion.timing, name: "Library Eyeball · Idle",
  desc: "巡书眼上下轻浮两像素，书签随身摆动，眼睑快速合上再舒展。24 帧循环。",
  tags: ["eyeball", "character", "idle", "hover", "library", "custom"],
};

export function drawBack(p, t, o) { drawRibbon(p, o, motion.at(t)); }
export function draw(p, t, o) { drawBody(p, o, motion.at(t)); }
