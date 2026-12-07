import { clamp, ease, fit, Rng, TAU } from "../../core/index.js";

// 16 PPU、Cue 2 倍放大，48×28 px 对应 6×3.5 的基础判定半轴。
const RADIUS_X = 48;
const RADIUS_Y = 28;
const ELLIPSE_ASPECT = RADIUS_Y / RADIUS_X;
const SPREAD = 0.15;
const START_REACH = 0.22;
const DURATION = 0.5;

export const meta = {
  name: "Rending shockwave",
  desc: "A warm flash rips outward along a ground ellipse and leaves a broken silver-blue wake.",
  tags: ["arcane", "burst", "shockwave", "aoe", "one-shot"],
  size: [120, 80],
  origin: [60, 40],
  duration: DURATION,
  fps: 30,
  loop: false,
  bg: "dark",
  options: {
    palette: ["#262b44", "#3a4466", "#5a6988", "#8b9bb4", "#c0cbdc", "#ead4aa", "#ffffff"],
    seed: 19,
  },
};

export function create(o) {
  const colors = fit(o.palette, 7);
  const rng = new Rng(o.seed);
  const fragments = Array.from({ length: 25 }, (_, index) => {
    const angle = index * TAU / 25 + rng.range(-0.13, 0.13);
    const radius = rng.range(0.59, 0.92);
    return {
      dx: Math.cos(angle),
      dy: Math.sin(angle),
      radius,
      drift: rng.range(0.08, 0.16),
      start: SPREAD * (1 - Math.cbrt((1 - radius) / (1 - START_REACH))),
      life: rng.range(0.22, 0.40),
      tail: rng.range(1.5, index % 5 === 0 ? 7 : 4),
      shard: index % 5 === 0,
    };
  });

  let t = 0;
  return {
    update(dt) {
      t += dt;
    },
    drawBack(p) {
      if (t >= 0.39) return;

      const spread = ease.outCubic(clamp(t / SPREAD));
      const front = RADIUS_X * (START_REACH + (1 - START_REACH) * spread);
      const cooling = clamp((t - 0.09) / 0.26);
      const echo = front - 6 - 8 * cooling;
      const verticalExtent = front * ELLIPSE_ASPECT;

      // 碎开的波缘仍贴着范围，前缘亮，内侧留下短促的冷色余波。
      p.shade(-front, -verticalExtent, front, verticalExtent, (x, y, pixel) => {
        const projectedY = y / ELLIPSE_ASPECT;
        const radius = Math.hypot(x, projectedY);
        const angle = Math.atan2(projectedY, x);
        const tears = 0.72 * Math.sin(6 * angle + 1.1 - t * 4) + 0.28 * Math.sin(13 * angle - 0.7);
        const folds = 0.5 + 0.5 * Math.sin(4 * angle - t * 8);
        const near = 0.5 + 0.5 * Math.sin(angle);
        const depth = front - 2.8 * (0.5 + 0.5 * tears) - radius;
        const tongue = clamp((folds - 0.52) / 0.48) ** 2;
        const width = (2.8 + 2 * near + 7 * tongue) * (1 - 0.78 * cooling);

        if (depth >= 0 && depth <= width && tears < 0.97 - 1.57 * cooling) {
          const hot = t < 0.13 && tears < 0.35 && folds > 0.25;
          pixel.a = 1 - 0.83 * clamp((cooling - 0.5) * 2);
          if (depth < 0.95 + 0.75 * near) return hot ? colors[6] : colors[cooling < 0.35 ? 5 : 3];
          if (depth < width * 0.48) return colors[cooling < 0.44 ? 4 : 2];
          if (depth < width * 0.82) return colors[cooling < 0.4 ? 3 : 2];
          return colors[1];
        }

        const wakeDepth = echo + 3 * tears - radius;
        if (t > 0.033 && wakeDepth >= 0 && wakeDepth <= (2 + 3 * near) * (1 - cooling) && folds > 0.40) {
          pixel.a = 1 - cooling;
          return colors[wakeDepth < 1 && tears < 0.08 ? 3 : 1];
        }
      });
    },
    draw(p) {
      if (t >= DURATION) return;

      if (t < 0.06) {
        const flash = 1 - t / 0.06;
        const w = 7 + 13 * flash;
        const h = 3 + 4 * flash;
        // 亮核在第一拍打开，第二拍只剩较窄的裂光。
        p.poly([[-w, 1], [-6, -3], [-1, -h], [4, -3], [w, -3], [7, 1], [1, h], [-5, 3]], colors[4]);
        p.poly([[-w * 0.7, 0], [-4, -2], [-1, -h + 1], [3, -2], [w * 0.7, -2], [5, 0], [1, h - 1], [-4, 2]], colors[5]);
        if (t < 0.035) {
          p.poly([[-w * 0.42, 0], [-3, -1], [-1, -h + 3], [2, -1], [w * 0.42, -1], [3, 0], [1, h - 3]], colors[6]);
        }
      }

      for (const fragment of fragments) {
        const age = (t - fragment.start) / fragment.life;
        if (age < 0 || age >= 1) continue;
        const reach = fragment.radius + fragment.drift * ease.outCubic(age);
        const x = fragment.dx * reach * RADIUS_X;
        const y = fragment.dy * reach * RADIUS_Y - 2 * Math.sin(age * Math.PI);
        const tail = fragment.tail * (1 - age);
        const tx = fragment.dx * tail;
        const ty = fragment.dy * tail * 0.6;
        const opacity = 1 - clamp((age - 0.55) / 0.45);
        if (fragment.shard && age < 0.46) {
          p.poly([[x, y], [x - tx * 0.5 - ty * 0.45, y - ty * 0.5 + tx * 0.35], [x - tx, y - ty],
            [x - tx * 0.7 + ty * 0.45, y - ty * 0.7 - tx * 0.35]], colors[age < 0.3 ? 4 : 3]);
        } else {
          p.line(x - tx, y - ty, x, y, colors[age < 0.3 ? 4 : 2], opacity);
        }
        p.dot(x, y, colors[age < 0.23 ? 6 : 3], opacity);
      }
    },
  };
}
