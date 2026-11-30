import { fit, smooth } from "../../core/index.js";
import { curve } from "../critters/_lib.js";
import { character, drawBody, drawRibbon, poseTimeline, rest } from "./_library-eyeball.js";

const height = [[0, -24], [4, -27], [6, -26], [8, -23], [10, -17], [12, -11.5],
  [14, -5.6], [15, -3.6], [17, -4.1], [20, -1.8]];
const width = [[0, 1], [4, 0.96], [9, 0.93], [12, 0.98], [15, 1.2], [17, 1.02], [20, 0.13]];
const squash = [[0, 1], [4, 1.03], [9, 1.10], [12, 0.79], [14, 0.40], [15, 0.24], [17, 0.29], [20, 0.09]];
const motion = poseTimeline(24, frame => {
  if (frame === 23) return;
  const recoil = smooth(0, 4, frame), fall = smooth(5, 14, frame);
  return {
    ...rest, x: -recoil + 1.8 * fall, y: curve(frame, height),
    sx: curve(frame, width), sy: curve(frame, squash), tilt: -0.065 * Math.sin(Math.PI * fall),
    gaze: [0.2 * fall, -3 * recoil + 1.7 * fall], pupil: rest.pupil - 1.7 * recoil,
    blink: smooth(6, 15, frame), tailLength: 16 - 2.5 * recoil - 13.5 * fall,
    tailDrag: rest.tailDrag - 2 * recoil - 2.5 * fall, tailWave: 3.6 - 2 * fall,
    body: frame <= 20, debrisAge: frame - 14,
  };
});

export const meta = {
  ...character, ...motion.timing, name: "Library Eyeball · Die",
  desc: "巡书眼缩瞳后加速坠落，落地压扁再回弹，两片纸屑分别翻落。第 24 帧消失。",
  tags: ["eyeball", "character", "die", "death", "library", "one-shot", "custom"],
};

export function drawBack(p, t, o) {
  const pose = motion.at(t);
  if (pose?.tailLength) drawRibbon(p, o, pose);
}

export function draw(p, t, o) {
  const pose = motion.at(t);
  if (!pose) return;
  if (pose.body) drawBody(p, o, pose);
  const age = pose.debrisAge;
  if (age < 0) return;
  const paper = fit(o.palette, 6);
  for (const side of [-1, 1]) {
    const distance = side < 0 ? 1.16 : 1.4, lift = side < 0 ? 2.0 : 1.65;
    const x = side * Math.round(7 + distance * age);
    const y = Math.round(-2 - lift * age + 0.20 * age * age);
    const tip = Math.round(1.4 * Math.cos(age + side));
    if (age < 7) p.line(x - side, y + tip, x + side, y, paper[2]);
    p.px(x, y, age < 7 ? paper[4] : paper[2]);
  }
}
