export async function startFrameTrace(client) {
  await client.send("Tracing.start", {
    categories: "toplevel,cc,benchmark,devtools.timeline,blink.user_timing,blink.animations,disabled-by-default-devtools.timeline.frame",
    transferMode: "ReturnAsStream",
  });
  return async () => {
    const completion = new Promise(resolve => client.once("Tracing.tracingComplete", resolve));
    await client.send("Tracing.end");
    const { stream } = await completion;
    const chunks = [];
    for (;;) {
      const chunk = await client.send("IO.read", { handle: stream });
      chunks.push(chunk.data);
      if (chunk.eof) break;
    }
    await client.send("IO.close", { handle: stream });
    return JSON.parse(chunks.join("")).traceEvents;
  };
}

export function motionFrames(events) {
  const start = events.find(event => event.name === "fair-start");
  const end = events.find(event => event.name === "fair-end");
  if (!start || !end) throw new Error("Missing motion capture markers");
  const sequences = new Map();
  const firstSecondSequences = new Map();
  const timestamps = new Set();
  const tasks = [];
  const layouts = [];
  for (const event of events) {
    if (event.pid !== end.pid) continue;
    if (event.ts >= end.ts || event.ts + (event.dur ?? 0) < start.ts) continue;
    // The same timestamp can appear on both the main and compositor reports.
    // Chromium also reuses span IDs, so use the presentation timestamps directly.
    if (event.name === "SubmitCompositorFrameToPresentationCompositorFrame" && event.ph === "e") {
      timestamps.add(event.ts);
    }
    if (event.name === "ThreadControllerImpl::RunTask" && event.tid === end.tid && event.dur > 50_000) {
      tasks.push({ start: (event.ts - start.ts) / 1000, duration: event.dur / 1000 });
    }
    if (event.name === "Layout" && event.tid === end.tid && event.ts < start.ts + 1_000_000) {
      const { dirtyObjects, totalObjects } = event.args?.beginData ?? {};
      layouts.push({ start: (event.ts - start.ts) / 1000, duration: event.dur / 1000, dirtyObjects, totalObjects });
    }
    if (event.name !== "PipelineReporter" || event.ph !== "b") continue;
    const report = event.args.frame_reporter;
    if (report.state === "STATE_NO_UPDATE_DESIRED") continue;
    const key = `${report.layer_tree_host_id}:${report.frame_source}:${report.frame_sequence}`;
    const presented = report.state.startsWith("STATE_PRESENTED");
    sequences.set(key, sequences.get(key) || presented);
    if (event.ts < start.ts + 1_000_000) firstSecondSequences.set(key, firstSecondSequences.get(key) || presented);
  }
  const frames = [...sequences.values()];
  const times = [...timestamps].sort((a, b) => a - b);
  const intervals = times.slice(1).map((time, i) => (time - times[i]) / 1000).sort((a, b) => a - b);
  if (!intervals.length) throw new Error("Insufficient compositor presentation timestamps");
  return {
    frames: frames.length,
    dropPercent: 100 * frames.filter(presented => !presented).length / frames.length,
    presentations: times.length,
    p95: intervals[Math.ceil(intervals.length * .95) - 1],
    worst: intervals.at(-1),
    tasks,
    layouts,
    firstSecond: {
      frames: firstSecondSequences.size,
      dropped: [...firstSecondSequences.values()].filter(presented => !presented).length,
    },
  };
}
