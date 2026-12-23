"use client";

import { useEffect, useRef, useState } from "react";
import { useToast } from "@/components/interface-controls";
import { IconButton } from "@/components/ui/icon-button";
import { useAvailabilityClock } from "@/components/ui/use-availability-clock";
import { interfaceCopy } from "@/content/interface";
import { profile } from "@/content/profile";
import type { AvailabilityConfig } from "@/content/types";
import { copyToClipboard } from "@/lib/clipboard";
import { playTactileSound, triggerHaptic } from "@/lib/sound-engine";
import styles from "./contact-page.module.css";

const COPIED_MS = 2000;

/** When copying is not possible, the address with the ID `addressId` is selected instead. */
export function CopyAddress({ address, addressId }: { address: string; addressId: string }) {
  const toast = useToast();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [copied, setCopied] = useState(false);
  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <IconButton icon={copied ? "check" : "copy"} aria-label={interfaceCopy.copyEmail} onClick={async () => {
      playTactileSound("click");
      const success = await copyToClipboard(address);
      toast(success ? interfaceCopy.copied : interfaceCopy.copyFailed);
      if (!success) {
        const text = document.getElementById(addressId);
        if (text) getSelection()?.selectAllChildren(text);
        return;
      }
      triggerHaptic("copy");
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), COPIED_MS);
    }} />
  );
}

/** Supporting text, not a card: what is open, what time it is there and how long an answer takes. */
export function Availability({ availability = profile.availability, location = profile.location.label }: { availability?: AvailabilityConfig; location?: string }) {
  const { snapshot } = useAvailabilityClock(availability);
  return (
    <section className={styles.availability} aria-label="Availability and local time">
      {availability.open ? (
        <p className={styles.status} data-online={snapshot?.isOnline || undefined}>
          <span>{availability.statusLabel}{availability.period ? <>, <span className={styles.period} aria-hidden="true">{availability.period}</span><span className="sr-only">{availability.periodAccessibleLabel}</span></> : null}</span>
        </p>
      ) : null}
      {/* The time is last, so nothing after it moves when it arrives. */}
      <p>
        {location}, <time dateTime={snapshot?.iso}><span className="sr-only">{availability.regionLabel}: </span>{`${snapshot?.timeStr ?? "--:-- --"} ${snapshot?.abbr ?? availability.timeZoneAbbr}`}</time>
      </p>
      <p>{snapshot?.scheduleLabel ?? `${availability.timeZoneAbbr} (${availability.timeZoneOffset})`}</p>
      {availability.responseCommitment ? <p>{availability.responseCommitment}</p> : null}
    </section>
  );
}
