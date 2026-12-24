import { copyToClipboard } from "./clipboard";

/**
 * The phone's own share sheet, or the link on the clipboard where there is none.
 * Null when the visitor closed the sheet again.
 */
export async function shareLink(title: string, url: string): Promise<"shared" | "copied" | "failed" | null> {
  if (navigator.share) {
    try {
      await navigator.share({ title, url });
      return "shared";
    } catch (error) {
      if ((error as DOMException).name === "AbortError") return null;
    }
  }
  return await copyToClipboard(url) ? "copied" : "failed";
}
