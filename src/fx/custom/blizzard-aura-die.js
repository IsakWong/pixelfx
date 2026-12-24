import { blizzardMeta, drawBlizzard } from "./_blizzard-shape.js";

export const meta = blizzardMeta("die", "消散", "地面冰爆停止，冰蓝风沿向外散开并淡去。");

export function draw(p, t, o) {
  drawBlizzard(p, t, o, "die");
}
