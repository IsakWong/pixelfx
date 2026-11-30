import { fit, smooth } from "../../core/index.js";
import { curve } from "../critters/_lib.js";
import { character, drawGhost, frameAt, oneShot } from "./_ghost.js";
import { draw as idle, drawBack as idleMotes } from "./ghost.js";

export const meta = {
  ...character, ...oneShot(24), name: "Ghost · Die",
  desc: "幽灵悬停一瞬后落地摊开，空布褶收拢消失，最后几点灵光向上飘散。",
  tags: [...character.tags, "die", "death", "collapse", "one-shot"],
};

const width = [[0, 1], [4, 0.85], [8, 0.92], [11, 1.2], [13, 1.34], [15, 1.12], [17, 0.82], [19, 0.35]];
const height = [[0, 1], [4, 0.96], [7, 1.02], [10, 0.72], [12, 0.31], [13, 0.17], [15, 0.24], [17, 0.14], [19, 0.06]];
// 起点在摊开的布边，左右两侧的碎光先后脱落。
const motes = [[-7, -5, 10], [6, 5, 11], [-2, -2, 12], [2, 2, 14], [-4, -3, 15]];

export function drawBack(p, time, o) {
  const f = frameAt(time, meta.fps);
  if (f === 0) return idleMotes(p, 0, o);
  if (f >= 23) return;
  const colors = fit(o.palette, 6);
  for (const [startX, drift, start] of motes) {
    const age = (f - start) / 8;
    if (age < 0 || age >= 1) continue;
    const x = Math.round(startX + drift * age);
    const y = -2 - Math.round(9 * age + Math.sin(Math.PI * age));
    if (age < 0.4) p.px(x, y + 1, colors[3]);
    p.px(x, y, colors[age < 0.35 ? 5 : age < 0.65 ? 4 : 2]);
  }
}

export function draw(p, time, o) {
  const f = frameAt(time, meta.fps);
  if (f === 0) return idle(p, 0, o);
  if (f > 19) return;
  const fall = smooth(5, 12, f);
  const lift = 2 * smooth(0, 4, f) * (1 - fall);
  drawGhost(p, o, {
    hem: -o.hover * (1 - fall) - lift, sx: curve(f, width), sy: curve(f, height),
    lean: -2 * Math.sin(Math.PI * fall), drag: 1 - 3 * fall, wave: f * 0.35,
    blink: f >= 5, mouthOpen: f < 7, face: f < 12,
  });
}
