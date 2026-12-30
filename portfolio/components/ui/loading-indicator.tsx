import "@/styles/loading-indicator.css";

/** The M3 loading indicator: one shape that turns and changes, for a wait of a few seconds.
    It is a picture only, so say in words what is being waited for. */
export function LoadingIndicator() {
  return <span className="m3-loading" aria-hidden="true"><span /></span>;
}
