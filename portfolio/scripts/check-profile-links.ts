import { links } from "../content/links";

const reportOnly = process.argv.includes("--report");

async function checkProfileLinks() {
  for (const link of Object.values(links)) {
    if (!link.href?.startsWith("https://")) continue;
    if (link.verification === "confirmed by owner") {
      console.log(`${link.id}: excluded (confirmed by owner)`);
      continue;
    }
    if (reportOnly) {
      console.log(`${link.id}: eligible for HTTP check`);
      continue;
    }
    try {
      const response = await fetch(link.href, { signal: AbortSignal.timeout(10_000) });
      await response.body?.cancel();
      console.log(`${link.id}: HTTP ${response.status}`);
      if (!response.ok) process.exitCode = 1;
    } catch {
      console.error(`${link.id}: request failed`);
      process.exitCode = 1;
    }
  }
}

void checkProfileLinks();
