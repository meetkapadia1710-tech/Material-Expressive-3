"use client";

import { useEffect, useState } from "react";
import { useToast } from "@/components/interface-controls";
import { IconSwap } from "@/components/ui/icon-swap";
import { achievementsPageCopy as copy } from "@/content/achievements";
import { copyToClipboard } from "@/lib/clipboard";
import { playTactileSound, triggerHaptic } from "@/lib/sound-engine";

const COPIED_MS = 2000;

/** Keeps both ends of a long ID, so it can still be compared with the certificate. */
export const shortenId = (id: string) => id.length <= 14 ? id : `${id.slice(0, 6)}…${id.slice(-4)}`;

export function CopyCredentialId({ id }: { id: string }) {
  const toast = useToast();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), COPIED_MS);
    return () => clearTimeout(timer);
  }, [copied]);

  return (
    <button type="button" className="m3-chip" onClick={async () => {
      playTactileSound("click");
      const success = await copyToClipboard(id);
      toast(success ? copy.idCopied : copy.idNotCopied);
      if (!success) return;
      setCopied(true);
      triggerHaptic("copy");
    }}>
      <IconSwap icon="copy" on={copied} /><span><span className="sr-only">{copy.copyId} </span>ID {shortenId(id)}</span>
    </button>
  );
}
