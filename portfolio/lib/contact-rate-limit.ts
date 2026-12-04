import { isIP } from "node:net";

// Best effort only: each serverless instance has its own memory. A shared store is
// needed for a deployment-wide quota. Trust proxy headers only on Vercel, where
// the platform supplies them; direct self-hosted requests share an unknown bucket.
const WINDOW_MS = 10 * 60 * 1000;
const LIMIT = 5;
const MAX_CLIENTS = 10_000;
const clients = new Map<string, { count: number; resetAt: number }>();

export function contactClientKey(headers: Headers): string {
  if (!process.env.VERCEL) return "unknown";
  const ip = headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim();
  return ip && isIP(ip) ? ip : "unknown";
}

export function checkContactRateLimit(key: string, now = Date.now()): number | null {
  for (const [client, entry] of clients) if (entry.resetAt <= now) clients.delete(client);
  let entry = clients.get(key);
  if (!entry) {
    if (clients.size >= MAX_CLIENTS) return Math.ceil(WINDOW_MS / 1000);
    entry = { count: 0, resetAt: now + WINDOW_MS };
    clients.set(key, entry);
  }
  if (entry.count >= LIMIT) return Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
  entry.count++;
  return null;
}
