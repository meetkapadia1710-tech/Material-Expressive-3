import { useSelectedLayoutSegments } from "next/navigation";

/**
 * The page that is shown, written like its address: "/" or "/projects/repograde". The 404 page has a name of
 * its own, whatever was asked for. `usePathname()` gives the wrong address there, and the server keeps the page
 * it made for one wrong address for an hour and shows it for all the others.
 */
export function usePagePath() {
  return `/${useSelectedLayoutSegments().join("/")}`;
}
