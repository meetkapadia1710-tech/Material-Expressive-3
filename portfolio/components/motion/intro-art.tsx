import { introOutlines } from "@/lib/intro-forms";
import { IntroLoader } from "./intro-loader";

/** Three places. Each holds all ten digits and shows one of them, so no text changes or moves while it counts. */
function Count() {
  return <span className="intro-count"><span className="intro-digits"><i /><i /><i /><b /></span></span>;
}

/**
 * The loading screen on Home. It has the colors of the poster below it, and the form that grows with
 * the number is the poster's: at the end the panel shrinks to the poster and the form moves to its place.
 * The number is there twice, on the panel and in the form, like the name on the poster.
 * `introGateScript` (lib/bootstrap-scripts.ts) counts, draws the form and starts the end; styles/intro.css has the rest.
 */
export function IntroArt() {
  return <div id="portfolio-intro" className="intro-loader">
    <IntroLoader />
    <div className="intro-panel" data-digits="1" suppressHydrationWarning>
      <div className="intro-ground" aria-hidden="true" />
      <div className="intro-picture" aria-hidden="true">
        <Count />
        <div className="intro-form" data-outlines={JSON.stringify(introOutlines())} suppressHydrationWarning><div className="intro-still"><Count /></div></div>
      </div>
      <p className="intro-caption" aria-live="polite" aria-atomic="true" suppressHydrationWarning>Preparing the portfolio</p>
      <div className="intro-meter sr-only" role="progressbar" aria-label="Loading portfolio" aria-valuenow={0} aria-valuemin={0} aria-valuemax={100} suppressHydrationWarning />
      <button className="button button-secondary button--medium m3-state intro-loader-skip" type="button" autoFocus>Skip intro</button>
    </div>
  </div>;
}
