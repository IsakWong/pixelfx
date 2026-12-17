// 霜心穿透冰枪 · Die（消散/击碎阶段）：撞墙或射程尽头瞬间白闪，
// 双翼冰枪在原位崩碎为 8 枚棱形碎冰片向四周与前方飞散消融至清空。
import { Rng, TAU, WHITE, clamp, ease, fit, flare } from "../../core/index.js";
import { LANCE_PALETTE, drawFrostLanceBody } from "./_frost-lance-shape.js";

const DURATION = 0.24; // 7 帧 @30fps

export const meta = {
  name: "霜心冰枪 · 消散",
  desc: "霜心穿透冰枪消散 Die：撞击瞬间纯白棱闪，双翼冰枪原位崩解为 8 枚碎冰片飞散融化。",
  tags: ["ice", "lance", "projectile", "die", "impact", "directional", "one-shot", "top-down", "custom"],
  size: [64, 32],
  origin: [32, 16],
  duration: DURATION,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { palette: LANCE_PALETTE, seed: 53 },
};

export function create(o) {
  const C = fit(o.palette, 6);
  const rng = new Rng(o.seed);

  // 沿原枪身分布的 8 枚崩裂冰片
  const pieces = [
    { x0: 14, y0: 0, angle: -0.22, reach: 14, size: 3.4 },
    { x0: 14, y0: 0, angle: 0.22, reach: 14, size: 3.4 },
    { x0: 2, y0: -4, angle: -0.95, reach: 8.5, size: 3.4 },
    { x0: 2, y0: 4, angle: 0.95, reach: 8.5, size: 3.4 },
    { x0: -4, y0: -6, angle: -1.4, reach: 6.5, size: 2.6 },
    { x0: -4, y0: 6, angle: 1.4, reach: 6.5, size: 2.6 },
    { x0: -8, y0: -2, angle: -2.4, reach: 12, size: 2.4 },
    { x0: -8, y0: 2, angle: 2.4, reach: 12, size: 2.4 },
  ].map((q) => ({
    ...q,
    angle: q.angle + rng.range(-0.14, 0.14),
    spin: rng.range(-4, 4),
    life: rng.range(0.14, 0.19),
  }));

  let t = 0;
  return {
    update(dt) {
      t += dt;
    },
    draw(p) {
      if (t >= DURATION - 0.005) return;

      // 第 0 帧：原位冷白冰枪闪白 + 枪尖崩闪
      if (t < 0.04) {
        drawFrostLanceBody(p, C, { stretch: 1, alpha: 1, flash: true });
        flare(p, 10, 0, 12, 0.9, C);
        return;
      }

      const dt = t - 0.03;
      if (dt < 0.08) {
        const f = 1 - dt / 0.08;
        flare(p, 8, 0, 10 * f, f * 0.7, C);
      }

      // 8 枚碎冰片原位飞散缩融
      for (const q of pieces) {
        if (dt >= q.life) continue;
        const u = dt / q.life;
        const d = q.reach * ease.outCubic(u);
        const x = q.x0 + Math.cos(q.angle) * d;
        const y = q.y0 + Math.sin(q.angle) * d;
        const alpha = 1 - clamp((u - 0.35) / 0.65);
        const sz = q.size * (1 - u * 0.55);
        if (sz < 1.3) {
          p.dot(x, y, C[3], alpha);
          continue;
        }
        const rot = q.angle + q.spin * u;
        const dx = Math.cos(rot) * sz, dy = Math.sin(rot) * sz;
        p.poly([[x + dx, y + dy], [x - dy * 0.45, y + dx * 0.45], [x - dx * 0.6, y - dy * 0.6]], C[4], alpha);
        p.poly([[x + dx, y + dy], [x + dy * 0.45, y - dx * 0.45], [x - dx * 0.6, y - dy * 0.6]], C[2], alpha);
        p.dot(x + dx, y + dy, WHITE, alpha);
      }
    },
  };
}
