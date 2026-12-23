"use client";

import { profile } from "@/content/profile";
import { useAvailabilityClock } from "@/components/ui/use-availability-clock";

/** The short version of the Contact page's status card: one status, one time, one line. */
export function AvailabilityCard() {
  const { availability } = profile;
  const { snapshot } = useAvailabilityClock(availability);
  return (
    <section className="availability-card" aria-label="Availability and local time">
      <p className="availability-status">{availability.statusLabel}</p>
      <p className="availability-time">
        <time dateTime={snapshot?.iso}>
          <span className="sr-only">{availability.regionLabel}: </span>
          <span className="availability-digits">{snapshot?.timeStr ?? "--:-- --"}</span>
        </time>{" "}
        <abbr title={availability.timeZoneOffset}>{snapshot?.abbr ?? availability.timeZoneAbbr}</abbr>
      </p>
      {availability.responseCommitment ? <p className="availability-support">{availability.responseCommitment}</p> : null}
    </section>
  );
}
