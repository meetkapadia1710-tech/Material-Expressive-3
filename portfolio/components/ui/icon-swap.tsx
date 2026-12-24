import { Icon, type IconName } from "@/components/icon";

/** An icon that turns into another one and back, such as "copy" into a check. */
export function IconSwap({ icon, to = "check", on }: { icon: IconName; to?: IconName; on: boolean }) {
  return <span className="m3-swap" data-on={on || undefined}><Icon name={icon} /><Icon name={to} /></span>;
}
