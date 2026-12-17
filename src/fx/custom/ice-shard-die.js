// 碎冰穿透冰屑 · Die（消散/命中阶段）：撞击瞬间纯白小十字闪 + 5 枚微冰渣崩散归零。
import { Rng, TAU, WHITE, clamp, ease, fit, sparkle } from "../../core/index.js";
import { SHARD_PALETTE, drawIceShardBody } from "./_ice-shard-shape.js";

const DURATION = 0.2; // 6 帧 @30fps

export const meta = {
  name: "碎冰冰屑 · 消散",
  desc: "碎冰穿透冰屑消散 Die：撞击瞬间冷白十字闪，冰刃崩解为 5 枚微冰渣散开融化。",
  tags: ["ice", "shatter", "shard", "projectile", "die", "impact", "directional", "one-shot", "top-down", "custom"],
  size: [40, 24],
  origin: [20, 12],
  duration: DURATION,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { palette: SHARD_PALETTE, seed: 39 },
};

export function create(o) {
  const C = fit(o.palette, 6);
  const rng = new Rng(o.seed);
  const bits = Array.from({ length: 6 }, (_, i) => ({
    angle: (i / 6) * TAU + rng.range(-0.28, 0.28),
    reach: rng.range(7, 13),
    life: rng.range(0.13, 0.18),
    big: i % 2 === 0,
  }));

  let t = 0;
  return {
    update(dt) {
      t += dt;
    },
    draw(p) {
      if (t >= DURATION) return;

      if (t < 0.035) {
        drawIceShardBody(p, C, { scale: 1, alpha: 1, flash: true });
        sparkle(p, 4, 0, 7, WHITE, C[3], 0.8);
        return;
      }

      const dt = t - 0.03;
      if (dt < 0.07) {
        const f = 1 - dt / 0.07;
        sparkle(p, 3, 0, 6 * f, WHITE, C[3], 0.6 * f);
      }

      for (const b of bits) {
        if (dt >= b.life) continue;
        const u = dt / b.life;
        const d = 1 + b.reach * ease.outCubic(u);
        const x = 2 + Math.cos(b.angle) * d;
        const y = Math.sin(b.angle) * d;
        const alpha = 1 - clamp((u - 0.3) / 0.7);
        p.dot(x, y, u < 0.35 ? WHITE : b.big ? C[4] : C[3], alpha);
        if (b.big && u < 0.65) {
          p.dot(x - Math.cos(b.angle), y - Math.sin(b.angle), C[2], alpha * 0.85);
        }
      }
    },
  };
}
