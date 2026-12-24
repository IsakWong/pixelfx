import { blizzardMeta, drawBlizzard } from "./_blizzard-shape.js";

export const meta = blizzardMeta("spawn", "起风", "贴地风弧向外展开，首簇冰棱从圈内地面迸出，衔接持续冰爆。");

export function draw(p, t, o) {
  drawBlizzard(p, t, o, "spawn");
}
