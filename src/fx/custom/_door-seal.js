// 三段动画沿用同一门槛枢轴和封印形状，按 16 PPU 原尺寸出图。
export const sealCanvas = { size: [42, 42], origin: [21, 38], fps: 24, bg: "dark" };
export const sealY = -13;
export const lockPalette = ["#3e2731", "#a22633", "#e43b44", "#f6757a", "#ffffff"];
export const unlockPalette = ["#733e39", "#d77643", "#feae34", "#fee761", "#ffffff"];

export function drawSealHalf(p, side, gap, y, colors, alpha = 1, flash = false) {
  const x = (offset) => side * (gap + offset);
  const rim = [[x(2), y - 6], [x(5), y - 6], [x(8), y - 3], [x(8), y + 3], [x(5), y + 6], [x(2), y + 6]];
  p.polyline(rim.map(([px, py]) => [px, py + 1]), colors[0], alpha);
  p.polyline(rim, colors[2], alpha);
  p.line(x(5), y - 3, x(5), y + 1, colors[1], alpha);
  p.line(x(3), y - 1, x(5), y - 1, colors[3], alpha);
  p.dot(x(8), y - 2, colors[flash ? 4 : 3], alpha);
}

export function drawSealCore(p, y, colors, flash = false) {
  const diamond = [[0, y - 4], [4, y], [0, y + 4], [-4, y], [0, y - 4]];
  p.poly(diamond, colors[0]);
  p.polyline(diamond, colors[2]);
  p.line(0, y - 2, 0, y + 1, colors[flash ? 4 : 3]);
  p.dot(0, y + 2, colors[1]);
}
