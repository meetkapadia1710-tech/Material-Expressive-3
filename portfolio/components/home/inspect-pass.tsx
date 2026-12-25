"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { IconButton } from "@/components/ui/icon-button";
import { closeDialog, Modal } from "@/components/ui/modal";
import { useDialogSource } from "@/lib/grow-from-source";
import { Icon } from "../icon";
import { useLanyardTheme } from "../motion/lanyard-theme";

const Lanyard = dynamic(() => import("../motion/Lanyard"), {
  ssr: false,
  loading: () => <div className="lanyard-inspect-loading" aria-hidden="true" />,
});

function InspectLanyard() {
  const lanyardTheme = useLanyardTheme();
  return (
    <Lanyard
      frontImage={lanyardTheme.frontImage}
      backImage={lanyardTheme.backImage}
      strapImage={lanyardTheme.strapImage}
      imageFit="cover"
      cardColor={lanyardTheme.cardColor}
      orientation="portrait"
      finish="glossy"
      cornerRadius={0.3}
      size={0.65}
      anchor="center"
      strapLength={0.5}
      strapColor={lanyardTheme.strapColor}
      strapWidth={0.65}
      metal="silver"
      gravity={1}
      damping={0.5}
      elasticity={0.5}
      breeze={0.5}
      interactive
      intro
    />
  );
}

/** The button for the 3D pass, and the dialog it hangs in. */
export function InspectPass() {
  const [open, setOpen] = useState(false);
  const source = useDialogSource();
  return (
    <>
      <button
        type="button"
        className="button button-text button--small m3-state"
        onClick={(event) => { source.from(event.currentTarget); setOpen(true); }}
        aria-haspopup="dialog"
      >
        <Icon name="spark" />
        <span>Inspect 3D Pass</span>
      </button>
      <Modal open={open} source={source} labelledBy="lanyard-modal-title" className="lanyard-inspect-dialog" onClose={() => setOpen(false)}>
        <header className="m3-dialog-header">
          <div>
            <h2 id="lanyard-modal-title" className="m3-dialog-title">Meet Kapadia · M3 Interactive Pass</h2>
            <p className="m3-dialog-supporting">Physics-simulated 3D badge · Drag to swing or grab edge to flip</p>
          </div>
          <IconButton icon="close" aria-label="Close 3D badge viewer" onClick={closeDialog} />
        </header>
        <div className="lanyard-inspect-canvas-wrapper">
          <InspectLanyard />
        </div>
        <footer className="lanyard-inspect-footer">
          <span><Icon name="spark" /> Material 3 Expressive Physical Motion</span>
          <button type="button" className="button button-secondary" onClick={closeDialog}>
            Close Viewer
          </button>
        </footer>
      </Modal>
    </>
  );
}
