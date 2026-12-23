import { Icon } from "@/components/icon";
import { Switch } from "@/components/ui/switch";
import { interfaceCopy } from "@/content/interface";

export interface FeedbackSwitchesProps {
  soundEnabled?: boolean;
  onToggleSound?: (enabled: boolean) => void;
  hapticEnabled?: boolean;
  onToggleHaptic?: (enabled: boolean) => void;
}

/** The sound and haptics rows of an `m3-list`, in the More sheet and the shortcuts dialog. */
export function FeedbackSwitches({ soundEnabled = false, onToggleSound, hapticEnabled = false, onToggleHaptic }: FeedbackSwitchesProps) {
  const copy = interfaceCopy.feedback;
  return <>
    {onToggleSound ? (
      <div className="m3-list-item">
        <Icon name={soundEnabled ? "volume" : "volume-x"} />
        <span className="m3-list-text">{copy.soundTitle}<small>{copy.soundDescription}</small></span>
        <Switch checked={soundEnabled} onChange={onToggleSound} aria-label={copy.soundAriaLabel} />
      </div>
    ) : null}
    {onToggleHaptic ? (
      <div className="m3-list-item">
        <Icon name="haptic" />
        <span className="m3-list-text">{copy.hapticTitle}<small>{copy.hapticDescription}</small></span>
        <Switch checked={hapticEnabled} onChange={onToggleHaptic} aria-label={copy.hapticAriaLabel} />
      </div>
    ) : null}
  </>;
}
