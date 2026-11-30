import { drawThrust, meta as chargeMeta } from "./wand-charge-thrust.js";

export const meta = {
  ...chargeMeta,
  name: "魔杖完美突刺",
  desc: "完美闪避后的白金突刺，长四芒亮尖贯穿向外张开的金色冲击环。",
  duration: 0.4,
  options: { palette: ["#be4a2f", "#f77622", "#feae34", "#fee761", "#ffffff"], seed: 73 },
};

export function draw(p, t, options) {
  drawThrust(p, t, options, true);
}
