import { ResumePage } from "@/components/resume/resume-page";
import { resumeCopy } from "@/content/resume";
import { getCodingStats } from "@/lib/coding-stats";
import type { Metadata } from "next";

export const revalidate = 3600;

export const metadata: Metadata = {
  alternates: { canonical: "/resume" },
  ...resumeCopy.meta,
};

export default async function Page() {
  const codingStats = await getCodingStats();
  return <ResumePage codingStats={codingStats} />;
}
