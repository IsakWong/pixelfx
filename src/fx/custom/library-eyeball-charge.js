import { fit, smooth } from "../../core/index.js";
import { curve } from "../critters/_lib.js";
import { character, drawBody, drawRibbon, poseTimeline, rest } from "./_library-eyeball.js";

const sparkRadius = [[19, 0], [22, 1.4], [24, 2.4], [26, 1.6], [29, 1]];
const motion = poseTimeline(30, frame => {
  const aim = smooth(0, 7, frame), gather = smooth(4, 21, frame);
  const ready = smooth(19, 24, frame), settle = smooth(23, 29, frame);
  return {
    ...rest, x: -1.4 * gather, y: rest.y - 1.6 * gather + 0.6 * settle,
    gaze: [3.5 * aim, -0.5 * aim], blink: 0.09 * aim + 0.28 * gather - 0.18 * ready,
    pupil: rest.pupil - 0.6 * aim - 1.1 * gather, charge: smooth(6, 24, frame),
    tailLength: 16 - 3.2 * gather + 1.1 * settle,
    tailDrag: rest.tailDrag - 6.0 * gather + 2.4 * settle + 0.7 * gather * Math.sin(frame / 3),
    tailWave: rest.tailWave - 3.3 * gather + 0.8 * settle + 0.5 * gather * Math.sin(frame / 4),
    ray: frame >= 8 && frame <= 22 ? 14 - 13 * smooth(7, 23, frame) : 0,
    moteSpread: frame >= 10 && frame < 24 ? 1 - smooth(9, 25, frame) : 0,
    spark: Math.round(curve(frame, sparkRadius)),
  };
});

export const meta = {
  ...character, ...motion.timing, name: "Library Eyeball · Charge",
  desc: "巡书眼向右锁定，瞳孔收紧，细光和光屑汇入虹膜，最后四分之一秒保持青白满蓄。",
  tags: ["eyeball", "character", "charge", "cast", "windup", "library", "custom"],
};

export function drawBack(p, t, o) {
  const pose = motion.at(t);
  if (pose) drawRibbon(p, o, pose);
}

export function draw(p, t, o) {
  const pose = motion.at(t);
  if (!pose) return;
  const focus = fit(o.focus, 5);
  drawBody(p, o, pose);

  const x = Math.round(pose.x + pose.gaze[0]), y = Math.round(pose.y + pose.gaze[1]);
  if (pose.ray) {
    const dx = Math.round(pose.ray), dy = Math.round(pose.ray * 0.65);
    const col = pose.ray > 10 ? focus[2] : focus[3];
    p.line(x + dx + 2, y - dy - 1, x + dx, y - dy, col);
    p.line(x - dx - 2, y + dy + 1, x - dx, y + dy, col);
  }
  if (pose.moteSpread > 0) {
    const span = pose.moteSpread;
    const color = span > 0.5 ? focus[2] : focus[3];
    p.px(x + Math.round(7 * span), y - Math.round(12 * span), color);
    p.px(x + Math.round(10 * span), y + Math.round(8 * span), color);
    p.px(x - Math.round(12 * span), y - Math.round(3 * span), color);
  }
  if (pose.spark) {
    p.line(x - pose.spark, y, x + pose.spark, y, focus[3]);
    if (pose.spark > 1) p.line(x, y - 1, x, y + 1, focus[3]);
    p.px(x, y, focus[4]);
    if (pose.charge > 0.99) p.px(x + 1, y, focus[4]);
  }
}
