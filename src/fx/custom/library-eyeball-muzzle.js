import { hex, WHITE } from "../../core/index.js";

const blue = hex("#0099db"), cyan = hex("#2ce8f5");

const flashes = [
  { length: 13, core: 7, flare: 3, flecks: [[9, -3], [6, 3]] },
  { length: 15, core: 5, flare: 2, flecks: [[12, -4], [10, 3], [15, 2]] },
  { length: 10, core: 2, flare: 1, flecks: [[15, -4], [13, 4]] },
  { length: 5, core: 0, flare: 0, flecks: [[14, 3], [11, -2]] },
  { length: 0, core: 0, flare: 0, flecks: [[8, 1], [6, -2]] },
];

export const meta = {
  name: "Library Eyeball · Muzzle",
  desc: "从瞳孔迸出的青白短闪，外缘散成两三颗像素光屑。",
  tags: ["muzzle", "laser", "eyeball", "library", "custom"],
  size: [24, 16], origin: [6, 8], bg: "dark", fps: 30,
  duration: flashes.length / 30, frameTicks: flashes.map(() => 1), loop: false,
};

export function draw(p, t) {
  const frame = flashes[Math.floor(t * meta.fps + 1e-7)];
  if (!frame) return;

  if (frame.length > 0) p.line(-2, 0, frame.length, 0, blue);
  if (frame.flare > 0) {
    p.line(-1, -frame.flare, frame.core + 2, 0, cyan);
    p.line(-1, frame.flare, frame.core + 2, 0, cyan);
    p.line(-2, 0, frame.core + 3, 0, cyan);
  }
  if (frame.core > 0) p.line(-2, 0, frame.core, 0, WHITE);
  for (const [x, y] of frame.flecks) p.px(x, y, frame.core > 2 ? cyan : blue);
}
