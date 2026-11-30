import { band, ease, fit, lerp, rng, seg, star, TAU } from "../../core/index.js";

const groundAspect = 0.625;
const strikeRadiusPx = 35;
const spires = [
  // 横向位置，地面位置，高度，半宽，尖端偏移，出现时间。
  [0, -2, 23, 5, 1, 0.014],
  [-8, 0, 15, 4, -5, 0.03],
  [8, 0, 17, 4, 5, 0.025],
  [-4, 6, 9, 3, -2, 0.055],
  [5, 6, 10, 3, 3, 0.045],
];

export const meta = {
  name: "占星水晶落点晶裂",
  desc: "蓝白闪光落地，尖晶从中心弹起，薄薄的碎光环沿地面掠开。",
  tags: ["custom", "enemy", "crystal", "impact", "one-shot"],
  size: [80, 64],
  origin: [40, 38],
  duration: 0.36,
  loop: false,
  fps: 30,
  bg: "dark",
  options: {
    palette: ["#262b44", "#3a4466", "#124e89", "#0099db", "#2ce8f5", "#c0cbdc", "#ffffff"],
    seed: 81,
  },
};

function drawSpire(p, x, groundY, height, width, lean, colors, bright) {
  const tip = [x + lean, groundY - height];
  const shoulderY = groundY - height * 0.39;
  const ridge = [x + lean * 0.32, groundY - 1];
  const left = [x - width, shoulderY];
  const right = [x + width, shoulderY + 1];
  const foot = [x, groundY + 1];
  p.poly([tip, right, foot, left], colors[1]);
  p.poly([tip, ridge, foot, left], colors[2 + bright]);
  p.poly([tip, right, foot, ridge], colors[3 + bright]);
  p.line(tip[0], tip[1], ridge[0], lerp(tip[1], ridge[1], 0.65), colors[4 + bright]);
}

export function draw(p, t, options) {
  if (t >= meta.duration) return;

  const colors = fit(options.palette, 7);
  if (t < 0.23) {
    const progress = seg(t, 0, 0.23);
    const radius = lerp(7, strikeRadiusPx, ease.outQuart(progress));
    band(p, 0, 0, radius, groundAspect, lerp(1.7, 0.9, progress), 1 - progress * 0.78,
      colors.slice(progress < 0.35 ? 2 : 1, progress < 0.35 ? 6 : 5),
      angle => Math.cos(angle * 8 + 0.5) > lerp(-0.96, -0.04, progress));
  }

  for (const [x, y, height, width, lean, delay] of spires) {
    if (t < delay || t >= 0.24) continue;
    const rise = ease.outCubic(seg(t, delay, delay + 0.073));
    const fracture = ease.inQuad(seg(t, 0.105, 0.24));
    const visibleHeight = height * rise * (1 - fracture);
    if (visibleHeight < 2) continue;
    drawSpire(p, x, y, visibleHeight, Math.max(1, width * (1 - fracture)), lean * rise,
      colors, t < 0.112 ? 1 : 0);
  }

  for (let i = 0; i < 13; i++) {
    const random = rng(options.seed, i);
    const start = random.range(0.036, 0.092);
    const lifetime = random.range(0.13, 0.24);
    const age = (t - start) / lifetime;
    if (age < 0 || age >= 1) continue;
    const angle = TAU * (i + random.range(-0.29, 0.29)) / 13;
    const distance = lerp(4, random.range(15, 33), ease.outCubic(age));
    const x = Math.cos(angle) * distance;
    const y = Math.sin(angle) * distance * groundAspect - random.range(7, 16) * Math.sin(Math.PI * age);
    if (age < 0.54) {
      const tipX = x + Math.cos(angle) * 2.1;
      const tipY = y + Math.sin(angle) * 2.1;
      p.poly([[tipX, tipY], [x - 2, y + 1], [x, y - 2]], colors[age < 0.23 ? 4 : 3]);
      p.px(tipX, tipY, colors[age < 0.24 ? 6 : 5]);
    } else {
      p.px(x, y, colors[age < 0.76 ? 3 : 2]);
    }
  }

  if (t < 0.06) {
    const flash = 1 - t / 0.06;
    p.poly(star(0, -4, 2.0 + flash * 2, 7 + flash * 5, 4, 0), colors[4]);
    p.poly(star(0, -4, 1.2 + flash, 4 + flash * 3, 4, 0), colors[6]);
  }
}
