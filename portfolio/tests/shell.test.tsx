import "./css-modules";
import test from "node:test";
import assert from "node:assert/strict";
import { renderToStaticMarkup } from "react-dom/server";
import { AppRouterContext, LayoutRouterContext } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { PathnameContext } from "next/dist/shared/lib/hooks-client-context.shared-runtime";
import { Icon } from "../components/icon";
import { symbolPaths } from "../components/icon-paths";
import { DestinationNav } from "../components/shell/destination-nav";
import { barDestinations, destinations, isCurrentDestination, moreDestinations } from "../components/shell/destinations";
import { SiteFooter } from "../components/site-footer";
import { navigation } from "../content/profile";
import { moveFrames, sampleEdge } from "../lib/shapes/navigation-indicator";

test("header, rail, bar and More sheet share one set of labels and icons", () => {
  assert.deepEqual(destinations.map(({ href, label }) => ({ href, label })), navigation.map(({ href, label }) => ({ href, label })));
  for (const { href, label, icon } of [...barDestinations, ...moreDestinations]) {
    const shared = destinations.find((destination) => destination.href === href);
    if (shared) assert.deepEqual({ label, icon }, { label: shared.label, icon: shared.icon });
    else assert.equal(href, "/resume");
  }
  const reachable = new Set([...barDestinations, ...moreDestinations].map(({ href }) => href));
  assert.ok(destinations.every(({ href }) => reachable.has(href)), "every destination is in the bar or behind More");
});

test("icons come from one set, and the selected state has a filled form", () => {
  for (const icon of [...destinations.map((destination) => destination.icon), "file" as const, "more" as const]) {
    const [plain, filled] = [renderToStaticMarkup(<Icon name={icon} />), renderToStaticMarkup(<Icon name={icon} filled />)];
    assert.match(plain, /viewBox="0 -960 960 960" fill="currentColor"/, icon);
    // Lines and dots have nothing to fill.
    assert.equal(plain === filled, icon === "code" || icon === "more", icon);
  }
});

test("an icon only has a filled form when it differs", () => {
  for (const [name, [plain, filled]] of Object.entries<[string, string?]>(symbolPaths)) {
    assert.match(plain, /^m?M?[-\d]/, name);
    assert.notEqual(filled, plain, name);
  }
});

test("a destination stays selected on its inner pages, and Home only on itself", () => {
  assert.equal(isCurrentDestination("/projects/repograde", "/projects"), true);
  assert.equal(isCurrentDestination("/projects", "/"), false);
  assert.equal(isCurrentDestination("/projects-old", "/projects"), false);
});

/** The rail and the bar as the server writes them: for an address someone asked for, and the page that Next.js shows there. */
const navigationOn = (address: string, ...page: (string | string[])[]) => {
  const parentTree = ["", { children: page.reduceRight<unknown>((children, segment) => [segment, { children }], ["__PAGE__", {}]) }];
  return renderToStaticMarkup(
    <AppRouterContext.Provider value={{} as never}><LayoutRouterContext.Provider value={{ parentTree, parentRenderTree: { data: {} } } as never}><PathnameContext.Provider value={address}>
      <DestinationNav label="Rail" placement="rail" destinations={destinations} />
      <DestinationNav label="Bar" placement="edge" destinations={barDestinations} more={{ open: false, onOpen() {} }} />
    </PathnameContext.Provider></LayoutRouterContext.Provider></AppRouterContext.Provider>,
  );
};
const marked = (html: string) => [...html.matchAll(/<(?:a|button)[^>]*data-highlighted[^>]*>/g)].map(([tag]) => tag.match(/ href="([^"]*)"/)?.[1] ?? "more");

test("the navigation marks the page that is shown, and nothing on the 404 page", () => {
  assert.deepEqual(marked(navigationOn("/")), ["/", "/"]);
  assert.deepEqual(marked(navigationOn("/skills", "skills")), ["/skills", "more"]);
  assert.deepEqual(marked(navigationOn("/projects/repograde", "projects", ["slug", "repograde", "d"])), ["/projects", "/projects"]);
  // The server makes the 404 page for one wrong address, keeps it for an hour and shows it for all the others.
  const lost = navigationOn("/nowhere", "/_not-found");
  assert.deepEqual(marked(lost), []);
  for (const { href } of [...destinations, ...moreDestinations]) assert.equal(navigationOn(`${href}/gone`, "/_not-found"), lost, `${href}/gone`);
});

test("the indicator's edges land on target, barely overshoot, and keep their speed when redirected", () => {
  const edge = { from: 0, velocity: 0, to: 400, stiffness: 380 };
  assert.equal(sampleEdge(edge, 0).value, 0);
  assert.ok(Math.abs(sampleEdge(edge, 0.65).value - 400) < 1);
  const peak = Math.max(...Array.from({ length: 65 }, (_, index) => sampleEdge(edge, index / 100).value));
  assert.ok(peak > 400 && peak < 408, `peak ${peak}`);
  const mid = sampleEdge(edge, 0.12);
  const redirected = sampleEdge({ from: mid.value, velocity: mid.velocity, to: 0, stiffness: 200 }, 0);
  assert.ok(Math.abs(redirected.value - mid.value) < 1e-9 && Math.abs(redirected.velocity - mid.velocity) < 1e-6);
});

test("the indicator's two pills show exactly what lies between its edges, and only shift and scale", () => {
  const edge = (from: number, to: number, stiffness = 380) => ({ from, velocity: 0, to, stiffness });
  const edges = { left: edge(0, 200, 200), right: edge(64, 264), top: edge(8, 8), bottom: edge(40, 40) };
  const { size, outer, inner } = moveFrames(edges);
  const numbers = (frame: string) => (frame.match(/-?[\d.]+/g) ?? []).map(Number);
  const visible = outer.map((frame, step) => { const left = numbers(frame)[0]; return { left, right: left + size.width + numbers(inner[step])[0] }; });
  const near = (value: number, wanted: number) => assert.ok(Math.abs(value - wanted) < .02, `${value} instead of ${wanted}`);
  near(visible[0].left, 0); near(visible[0].right, 64);
  near(visible.at(-1)!.left, 200); near(visible.at(-1)!.right, 264);
  visible.forEach(({ left, right }, step) => {
    if (step === visible.length - 1) return;
    const seconds = step / (visible.length - 1) * .65;
    near(left, sampleEdge(edges.left, seconds).value); near(right, sampleEdge(edges.right, seconds).value);
  });
  assert.ok(Math.max(...visible.map(({ left, right }) => right - left)) > 80, "it stretches on the way");
  assert.ok([...outer, ...inner].every((frame) => /^(translate|translate[XY])\([^)]*\)( scale\([^)]*\))?$/.test(frame)));
});

test("the footer keeps its links and names its group", () => {
  const html = renderToStaticMarkup(<SiteFooter />);
  assert.match(html, /<nav aria-labelledby="footer-links-title"/);
  for (const text of ["GitHub", "LinkedIn", "Email", "Find me elsewhere"]) assert.ok(html.includes(text), text);
  assert.equal((html.match(/<a /g) ?? []).length, 3);
  assert.equal((html.match(/<button/g) ?? []).length, 1);
});
