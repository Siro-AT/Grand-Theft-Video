import assert from "node:assert/strict";
import { createServer } from "vite";

const server = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
try {
  const { gait } = await server.ssrLoadModule("/gait.js");
  for (const side of [-1, 1]) {
    const clearance = [];
    let maxChange = 0;
    let last = gait(0, 1).step(side);
    for (let i = 1; i <= 650; i++) {
      const pose = gait((i % 650) / 650, 1);
      const step = pose.step(side);
      for (const key of Object.keys(step)) {
        assert.ok(Number.isFinite(step[key]));
        maxChange = Math.max(maxChange, Math.abs(step[key] - last[key]));
      }
      last = step;
      // Forward kinematics to the bottom of the toe and heel.
      const ankle =
        pose.height +
        0.006 -
        0.444 * Math.cos(step.hip) -
        0.45 * Math.cos(step.hip + step.knee);
      const roll = step.hip + step.knee + step.foot;
      clearance.push(
        ankle -
          0.094 * Math.cos(roll) -
          Math.max(0.092 * Math.sin(roll), -0.186 * Math.sin(roll)),
      );
    }
    const min = Math.min(...clearance),
      max = Math.max(...clearance);
    console.log({ side, min, max, maxChange });
    assert.ok(min > -0.005 && min < 0.005, "sole contact");
    assert.ok(max > 0.035 && max < 0.22, "swing height");
    assert.ok(maxChange < 0.16, "angular continuity including wrap");
    assert.deepEqual(gait(0, 0).step(side), gait(0.4, 0).step(side));
  }
} finally {
  await server.close();
}
