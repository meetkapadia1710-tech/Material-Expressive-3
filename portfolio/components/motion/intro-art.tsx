import { shapeOutlines, svgOutline } from "@/lib/shapes/rounded-polygons";
import { IntroLoader } from "./intro-loader";

import { loopMix } from "@/lib/shapes/shape-clock";

const firstPath = svgOutline(shapeOutlines.roundedSquare);
const frames = Array.from({ length: 33 }, (_, index) => {
  const phase = index / 32;
  return `${phase * 100}% { transform: rotate(${phase * 360 - 12}deg) scale(${.95 + .09 * loopMix(phase * 2)}); }`;
}).join("\n");
const pulseStyle = `
@keyframes intro-turn {
  ${frames}
}
`;

export function IntroArt() {
  return <div id="portfolio-intro" className="intro-loader">
    <style>{pulseStyle}</style><IntroLoader /><div className="intro-loader-content">
      <div className="intro-loader-lanyard-wrapper"><div className="intro-loader-shape" aria-hidden="true"><svg viewBox="-5 -5 110 110" shapeRendering="geometricPrecision"><path d={firstPath} /></svg></div></div>
      <div className="intro-loader-meta">
        <div className="intro-loader-number-row" aria-hidden="true">
          <span className="intro-loader-number" suppressHydrationWarning>
            <span suppressHydrationWarning /><span suppressHydrationWarning /><span suppressHydrationWarning />
          </span><span className="intro-loader-percent">%</span>
        </div>
        <div className="intro-loader-bar-track" role="progressbar" aria-label="Loading portfolio" aria-valuenow={0} aria-valuemin={0} aria-valuemax={100} suppressHydrationWarning><div className="intro-loader-bar-fill"  suppressHydrationWarning /></div>
        <span className="intro-loader-caption" aria-live="polite" aria-atomic="true" suppressHydrationWarning>Preparing the portfolio</span>
        <span className="sr-only" role="status" aria-busy="true" aria-label="Loading portfolio" />
      </div>
    </div>
    <button className="button button-secondary intro-loader-skip" type="button" autoFocus>Skip intro</button>
  </div>;
}
