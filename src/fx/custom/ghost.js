import { fit, TAU } from "../../core/index.js";
import { shift } from "../critters/_lib.js";
import { meta as original } from "../critters/ghost.js";
import { character, drawGhost } from "./_ghost.js";

export const meta = {
  ...character, name: "Ghost · Idle",
  desc: "16 PPU 的布单幽灵。圆顶轻轻浮动，两只眼睛张望、眨动，波浪形裙摆拖在身后，落下几点微光。",
  tags: [...character.tags, "idle", "hover", "loop"],
  duration: original.duration, loop: true, fps: 15,
};

const drift = angle => Math.round(2 * Math.sin(angle));
const bob = angle => Math.round(-1.6 * Math.sin(2 * angle + 0.8));
const phaseAt = (time, seed) => shift(time, meta.duration, seed) / meta.duration;

export function drawBack(p, time, o) {
  const phase = phaseAt(time, o.seed), angle = phase * TAU;
  const colors = fit(o.palette, 6);
  // 微光从当时的裙摆位置脱落，逐级变暗。
  for (const [i, offset] of [-4, 4, 0].entries()) {
    const age = (phase * 2 + i / 3) % 1;
    if (age < 0.12 || age > 0.88) continue;
    const birth = angle - age * Math.PI;
    const moteX = drift(birth) + offset + Math.round(Math.sin(age * TAU + i));
    const moteY = -o.hover + bob(birth) + 1 + Math.round(age * 5);
    p.px(moteX, moteY, colors[age < 0.38 ? 4 : age < 0.68 ? 3 : 2]);
  }
}

export function draw(p, time, o) {
  const phase = phaseAt(time, o.seed), angle = phase * TAU;
  drawGhost(p, o, {
    x: drift(angle), hem: -o.hover + bob(angle), wave: 2 * angle, drag: -Math.cos(angle),
    look: phase < 0.29 ? 0 : phase < 0.54 ? 1 : phase < 0.79 ? -1 : 0,
    blink: phase >= 0.81 && phase < 0.86, mouthOpen: Math.sin(2 * angle) > -0.2,
  });
}
