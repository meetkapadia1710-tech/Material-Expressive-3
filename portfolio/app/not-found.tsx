import Link from "next/link";
import { Stage } from "@/components/ui/stage";
import { siteCopy } from "@/content/profile";

const copy = siteCopy.notFound;

export const metadata = { title: copy.title };

/** `public/offline.html` is a copy of it with its own words. */
export default function NotFound() {
  return (
    <section className="page-width">
      <Stage page="lost" mark={copy.mark} form="softBurst" change="flower">
        <h1>{copy.title}</h1>
        <p>{copy.description}</p>
        <div className="stage-actions">
          <Link className="button button-primary button--medium m3-state" href="/">{copy.home}</Link>
          <Link className="button button-tonal button--medium m3-state" href="/projects">{copy.projects}</Link>
          {/* An empty address is this one, so it loads again, with or without scripts. */}
          <a className="button button-tonal button--medium m3-state" href="">{copy.retry}</a>
        </div>
      </Stage>
    </section>
  );
}
