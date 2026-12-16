import cycle from "./assets/walk.json";
import { MathUtils } from "three";

// Distance rather than wall time drives the capture, including slow steps.
export function gait(phase, blend) {
  const frame = phase * cycle.length,
    i = Math.floor(frame);
  const a = cycle[i],
    b = cycle[(i + 1) % cycle.length];
  const channel = (k) => MathUtils.lerp(a[k], b[k], frame - i) * blend;
  const height = 0.973 + channel(0) * 0.05 - 0.023 * blend;
  function step(side) {
    const k = side < 0 ? 3 : 8;
    const forward = channel(k) * 0.052;
    const roll = MathUtils.clamp(channel(k + 2) * 0.58, -0.52, 0.36);
    const contact =
      0.094 * Math.cos(roll) +
      Math.max(-0.186 * Math.sin(roll), 0.092 * Math.sin(roll));
    const ankle = Math.max(contact, 0.094 + channel(k + 1) * 0.049);
    const dy = height + 0.006 - ankle;
    const angle = Math.atan2(forward, dy);
    const bend = Math.acos(Math.min(1, Math.hypot(forward, dy) / 0.894));
    return {
      hip: angle + bend,
      knee: -2 * bend,
      foot: bend - angle + roll,
      arm: channel(k + 3) * 0.84 - 0.085,
      elbow: 0.26 + channel(k + 4) * 0.68,
    };
  }
  return { height, sway: channel(1) * 0.053, twist: channel(2), step };
}
