import { fit, TAU } from "../../core/index.js";
import { shift } from "../critters/_lib.js";
import { character, drawGhost } from "./_ghost.js";

export const meta = {
  ...character, name: "Ghost · Walk",
  desc: "幽灵向右探身滑行，下摆慢半拍向后翻卷，身后留下一串短短的微光。原地循环，可镜像向左。",
  tags: [...character.tags, "walk", "move", "glide", "loop"],
  duration: 0.75, loop: true, fps: 24,
};

const phaseAt = (time, seed) => shift(time, meta.duration, seed) / meta.duration;

export function drawBack(p, time, o) {
  const phase = phaseAt(time, o.seed);
  const colors = fit(o.palette, 6);
  for (let i = 0; i < 3; i++) {
    const age = (phase + i / 3) % 1;
    if (age < 0.12 || age > 0.91) continue;
    const x = -4 - Math.round(10 * age);
    const y = -o.hover + Math.round(2 * age + Math.sin(TAU * (age + i / 3)));
    p.px(x, y, colors[age < 0.38 ? 4 : age < 0.72 ? 3 : 2]);
    if (age > 0.23 && age < 0.57) p.px(x + 1, y, colors[3]);
  }
}

export function draw(p, time, o) {
  const angle = phaseAt(time, o.seed) * TAU;
  const push = (1 - Math.cos(angle)) / 2;
  const follow = (1 - Math.cos(angle - 0.85)) / 2;
  drawGhost(p, o, {
    x: Math.round(2 * push) - 1, hem: -o.hover + Math.cos(angle),
    lean: 1 + 2.75 * push, drag: -1 - 3 * follow, wave: angle,
    sx: 1 + 0.07 * push, sy: 1 - 0.12 * push, look: 2, mouthOpen: push < 0.45,
  });
}
