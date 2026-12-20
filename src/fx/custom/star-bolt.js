import { fit, TAU } from "../../core/index.js";

export const meta = {
  name: "魔法星弹 · 跳射与折返",
  desc: "白金四角星向右飞掠，彗尾分成两缕细丝与星屑，折返时星尖掠过一道冰白亮边。",
  tags: ["custom", "light", "projectile", "star", "loop"],
  size: [32, 20], origin: [20, 10], fps: 25, duration: 0.32, loop: true, bg: "dark",
  options: { palette: ["#d77643", "#feae34", "#fee761", "#ffffff", "#2ce8f5"], returning: false },
};

export function drawBack(p, t, o) {
  const [amber, gold, yellow, white, ice] = fit(o.palette, 5);
  const u = t / meta.duration;
  const wave = Math.sin(TAU * u);
  const edge = o.returning ? ice : gold;
  // 尾迹跟随弹芯转向，断开的星尘从根部向尾端剥离。
  p.line(-4, 0, -14 + Math.round(2 * wave), 0, s => s < 0.46 ? yellow : s < 0.8 ? gold : amber);
  for (const sign of [-1, 1]) {
    const v = (u + (sign > 0 ? 0.5 : 0)) % 1;
    const x = -6 - Math.floor(v * 13);
    const y = sign * (2 + Math.round(2 * Math.sin(v * Math.PI)));
    p.line(-4, sign, -8 - Math.round(sign * wave), sign * 2, edge);
    p.px(x, y, v < 0.5 ? white : edge);
    if (v < 0.6) p.px(x + 1, y, yellow);
    if (Math.abs(v - 0.25) < 0.06) {
      p.px(x - 1, y, edge);
      p.px(x, y + 1, yellow);
      p.px(x, y - 1, yellow);
    }
  }
}

export function draw(p, t, o) {
  const [, gold, yellow, white, ice] = fit(o.palette, 5);
  const wave = Math.sin(TAU * t / meta.duration);
  const r = 6 + Math.round(wave);
  // 用阶梯状切面收尖，保留白芯和星角间的负形。
  for (let y = -r; y <= r; y++) {
    const ay = Math.abs(y);
    const width = [7, 3, 2, 1][ay] ?? 0;
    for (let x = -width; x <= width; x++) {
      const d = Math.abs(x) + ay;
      const tip = (x === 0 && ay === r) || Math.abs(x) === 7;
      const rim = Math.abs(x) === width || (x === 0 && ay >= r - 1);
      const color = tip ? gold : rim ? yellow : d <= 2 || x === 0 || y === 0 ? white : gold;
      p.px(x, y, color);
    }
  }
  if (o.returning) {
    for (const sign of [-1, 1]) {
      p.line(-3, sign * 6, 1, sign * 5, ice);
      p.line(2, sign * 5, 5, sign * 2, white);
      p.px(6, sign * 2, ice);
    }
  }
}
