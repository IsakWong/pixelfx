import { fit } from "../../core/index.js";
import { character, drawGhost, frameAt, oneShot } from "./_ghost.js";
import { draw as idle, drawBack as idleMotes } from "./ghost.js";

// 命中当拍压扁，布头先向左折，下摆随后甩回；最后一拍接待机首帧。
const recoil = [
  { x: -1, lean: -3, drag: 2, sx: 1.13, sy: 0.82, wince: true, flash: true },
  { x: -3, lean: -3, drag: 3, sx: 1.08, sy: 0.85, wince: true, flash: true },
  { x: -3, lean: -2, drag: 3, sx: 0.96, sy: 0.98, wince: true },
  { x: -2, lean: -1, drag: 2, sx: 0.94, sy: 1.04, blink: true },
  { x: -1, lean: 1, drag: -1, sy: 1.02, blink: true },
  { x: 1, lean: 1, drag: -2, sy: 0.97 },
  { x: 0, drag: -1 },
];

export const meta = {
  ...character, ...oneShot(recoil.length + 1), name: "Ghost · Hit",
  desc: "右侧命中，布身短促亮起并向左折回，裙摆回弹后接回待机。",
  tags: [...character.tags, "hit", "hurt", "recoil", "one-shot"],
};

export function drawBack(p, time, o) {
  const f = frameAt(time, meta.fps);
  if (f >= meta.frameTicks.length) return;
  if (f >= 5) return idleMotes(p, 0, o);
  if (f > 2) return;
  const colors = fit(o.palette, 6);
  const x = 7 + f * 2, y = -o.hover - 10;
  p.line(x, y - 1 - f, x + 2, y - 3 - f, colors[f === 0 ? 5 : 3]);
  p.line(x + 1, y + 1, x + 3, y + 1, colors[f < 2 ? 4 : 2]);
}

export function draw(p, time, o) {
  const f = frameAt(time, meta.fps);
  if (f === recoil.length) return idle(p, 0, o);
  if (f < recoil.length) drawGhost(p, o, { hem: -o.hover, wave: 0.7 * f, mouthOpen: true, ...recoil[f] });
}
