import { expressiveShapes, morphRoundedPolygon } from "@/lib/shapes/rounded-polygons";
import { IntroLoader } from "./intro-loader";

const paths = [0, 50, 100].map(value => morphRoundedPolygon(expressiveShapes, value));

export function IntroArt() {
  return <div id="portfolio-intro" className="intro-loader">
    <IntroLoader /><div className="intro-loader-content">
      <div className="intro-loader-lanyard-wrapper"><div className="intro-loader-shape" aria-hidden="true">{paths.map((d) => <svg key={d} viewBox="0 0 100 100"><path d={d} /></svg>)}</div></div>
      <div className="intro-loader-meta">
        <div className="intro-loader-number-row" aria-hidden="true"><span className="intro-loader-number" suppressHydrationWarning>0</span><span className="intro-loader-percent">%</span></div>
        <div className="intro-loader-bar-track" role="progressbar" aria-label="Loading portfolio" aria-valuenow={0} aria-valuemin={0} aria-valuemax={100} suppressHydrationWarning><div className="intro-loader-bar-fill"  suppressHydrationWarning /></div>
        <span className="intro-loader-caption" aria-live="polite" aria-atomic="true" suppressHydrationWarning>Preparing the portfolio</span>
        <span className="sr-only" role="status" aria-busy="true" aria-label="Loading portfolio" />
      </div>
    </div>
    <button className="button button-secondary intro-loader-skip" type="button" autoFocus>Skip intro</button>
  </div>;
}
