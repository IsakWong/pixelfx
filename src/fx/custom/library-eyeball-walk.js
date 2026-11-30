import { TAU } from "../../core/index.js";
import { character, drawBody, drawRibbon, poseTimeline, rest } from "./_library-eyeball.js";

const motion = poseTimeline(18, frame => {
  const a = TAU * frame / 18;
  const glide = (1 - Math.cos(a)) / 2, kick = Math.sin(a);
  const trail = (1 - Math.cos(a - 0.68)) / 2;
  return {
    ...rest, x: 3.2 * glide - 0.8 * kick, y: -23 - 3.6 * glide + 0.35 * kick,
    sx: 1 + 0.065 * glide + 0.016 * kick, sy: 1 - 0.055 * glide - 0.018 * kick,
    tilt: -0.12 * glide, gaze: [2.1 + 0.9 * glide, -0.4 * glide], blink: 0.14 * glide,
    tailLength: 16 - 2.5 * trail + 0.4 * kick, tailDrag: -2.6 - 12.3 * trail,
    tailWave: 2.6 - 4.9 * trail + 0.9 * Math.sin(a - 0.5),
  };
}, { loop: true });

export const meta = {
  ...character, ...motion.timing, name: "Library Eyeball · Walk",
  desc: "巡书眼低身发力后向前滑，书签慢半拍甩出再收回。18 帧循环。",
  tags: ["eyeball", "character", "walk", "move", "glide", "library", "custom"],
};

export function drawBack(p, t, o) { drawRibbon(p, o, motion.at(t)); }
export function draw(p, t, o) { drawBody(p, o, motion.at(t)); }
