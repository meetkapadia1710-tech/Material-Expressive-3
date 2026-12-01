import { NextResponse } from "next/server";
import { CODING_STATS_REVALIDATE_SECONDS } from "@/lib/coding-stats-core";
import { getCodingStats } from "@/lib/coding-stats";

export const revalidate = 3600;

export async function GET() {
  const bundle = await getCodingStats();

  return NextResponse.json(bundle, {
    headers: { "Cache-Control": `public, s-maxage=${CODING_STATS_REVALIDATE_SECONDS}, stale-while-revalidate=86400` },
  });
}

