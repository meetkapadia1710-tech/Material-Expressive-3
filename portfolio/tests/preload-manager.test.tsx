import { test } from "node:test";
import assert from "node:assert/strict";
import { startPreloadTasks } from "../lib/preload-manager";

test("weighted completion is monotonic and failures settle", async () => {
  const values: number[] = [];
  const outcomes: string[] = [];
  const tasks = [
    { id: "a", label: "a", weight: 1, run: async () => {} },
    { id: "b", label: "b", weight: 3, run: async () => { throw new Error("offline"); } },
  ];
  await startPreloadTasks(tasks, (event) => { values.push(event.progress); outcomes.push(event.outcome); }).done;
  assert.deepEqual(values, [25, 100]);
  assert.deepEqual(outcomes, ["complete", "failed"]);
});

test("timeout settles accounting without cancelling the work", async () => {
  let finish!: () => void;
  let finished = false;
  const outcomes: string[] = [];
  const running = startPreloadTasks([{ id: "slow", label: "slow", weight: 1, run: () => new Promise<void>((resolve) => { finish = () => { finished = true; resolve(); }; }) }], (event) => outcomes.push(event.outcome), 10);
  await running.done;
  assert.deepEqual(outcomes, ["timeout"]);
  assert.equal(finished, false);
  finish();
  await Promise.resolve();
  assert.equal(finished, true);
  assert.deepEqual(outcomes, ["timeout"]);
});

test("unsubscribing does not stop pending preload tasks", async () => {
  let finish!: () => void;
  let updates = 0;
  const running = startPreloadTasks([{ id: "slow", label: "slow", weight: 1, run: () => new Promise<void>((resolve) => { finish = resolve; }) }], () => updates++);
  await Promise.resolve();
  running.unsubscribe();
  finish();
  await running.done;
  assert.equal(updates, 0);
});

test("invalid weights are rejected", () => {
  assert.throws(() => startPreloadTasks([{ id: "bad", label: "bad", weight: 0, run: async () => {} }], () => {}));
});
