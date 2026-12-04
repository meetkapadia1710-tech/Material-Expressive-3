import assert from "node:assert/strict";
import { test } from "node:test";
import { loopMix, sampleSpring } from "../lib/shapes/shape-clock";

test("the analytic spring is independent of callback cadence and gaps", () => {
  const expected = sampleSpring(0, 0, 1, 0.35, 21);
  for (const hz of [60, 90, 120, 144]) {
    let state = { value: 0, velocity: 0 };
    let elapsed = 0;
    while (elapsed < 0.35) {
      const dt = Math.min(0.35 - elapsed, elapsed > .08 && elapsed < .1 ? .04 : 1/hz);
      state = sampleSpring(state.value, state.velocity, 1, dt, 21);
      elapsed += dt;
    }
    assert.ok(Math.abs(state.value - expected.value) < 1e-12);
    assert.ok(Math.abs(state.velocity - expected.velocity) < 1e-12);
  }
});

test("retargeting preserves the current position and velocity", () => {
  const inFlight = sampleSpring(0, 0, 1, .055, 21);
  assert.deepEqual(sampleSpring(inFlight.value, inFlight.velocity, 0, 0, 21), inFlight);
  assert.ok(sampleSpring(inFlight.value, inFlight.velocity, 0, .001, 21).value > inFlight.value);
});

test("loop phase and derivative agree at the seam", () => {
  const step = .00001;
  assert.equal(loopMix(0), loopMix(1));
  assert.ok(Math.abs((loopMix(step) - loopMix(-step)) - (loopMix(1+step) - loopMix(1-step))) < 1e-12);
});
