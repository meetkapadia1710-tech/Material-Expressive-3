import Link from "next/link";
import { EmptyState } from "@/components/ui/empty-state";
import { siteCopy } from "@/content/profile";

const copy = siteCopy.notFound;

export const metadata = { title: copy.title };

export default function NotFound() {
  return (
    <section className="page-width">
      <EmptyState page mark={copy.mark} title={copy.title} text={copy.description}>
        <Link className="button button-primary button--medium m3-state" href="/">{copy.home}</Link>
        <Link className="button button-tonal button--medium m3-state" href="/projects">{copy.projects}</Link>
        {/* An empty address is this one, so it loads again, with or without scripts. */}
        <a className="button button-tonal button--medium m3-state" href="">{copy.retry}</a>
      </EmptyState>
    </section>
  );
}
