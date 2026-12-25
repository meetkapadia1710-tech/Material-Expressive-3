"use client";

import { useEffect, useRef } from "react";
import { MaterialForm } from "@/components/motion/material-form";
import { useAvailabilityClock } from "@/components/ui/use-availability-clock";
import { profile } from "@/content/profile";
import { whenSeen } from "@/lib/when-seen";

/** The time where the owner of this page is, on a dial and in numbers. Both are empty until a script knows it. */
export function ClockWidget() {
  const { availability } = profile;
  const { snapshot } = useAvailabilityClock(availability);
  const dial = useRef<HTMLSpanElement>(null);
  const time = useRef({ hour: 0, minute: 0 });

  useEffect(() => {
    if (!snapshot) return;
    const element = dial.current!;
    time.current = { hour: ((snapshot.hour24 % 12) + snapshot.minute / 60) * 30, minute: snapshot.minute * 6 };
    if (element.dataset.running) turnHands(element, time.current);
  }, [snapshot]);

  // The hands start at twelve and swing to the time when somebody sees them.
  useEffect(() => whenSeen(dial.current!, () => {
    const element = dial.current!;
    element.dataset.running = "true";
    turnHands(element, time.current);
  }), []);

  return (
    <li className="widget" data-reveal>
      <MaterialForm name="cookie12" className="widget-form widget-clock" />
      <span className="clock-dial" ref={dial} aria-hidden="true">
        <b>12</b><b>3</b><b>9</b>
        <i data-hand="hour" /><i data-hand="minute" />
      </span>
      <p className="clock-time">
        <time dateTime={snapshot?.iso}>
          <span className="sr-only">{availability.regionLabel}: </span>
          <span className="clock-digits">{snapshot?.timeStr ?? "--:-- --"}</span>
        </time>{" "}
        {snapshot?.abbr ?? availability.timeZoneAbbr}
        <span className="sr-only"> ({availability.timeZoneOffset})</span>
      </p>
    </li>
  );
}

/** Always forward, also from eleven to twelve, and never more than once around. */
function turnHands(dial: HTMLElement, angles: { hour: number; minute: number }) {
  for (const hand of dial.querySelectorAll<HTMLElement>("[data-hand]")) {
    const now = Number.parseFloat(hand.style.rotate) || 0;
    hand.style.rotate = `${now + ((((angles[hand.dataset.hand as "hour" | "minute"] - now) % 360) + 360) % 360)}deg`;
  }
}
