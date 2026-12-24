import { blizzardMeta, drawBlizzard } from "./_blizzard-shape.js";

export const meta = blizzardMeta("idle", "持续", "风沿内的冰纹从地面裂开，冰簇大小交替迸发，碎晶贴地扩散，风眼中心留空。");

export function draw(p, t, o) {
  drawBlizzard(p, t, o, "idle");
}
