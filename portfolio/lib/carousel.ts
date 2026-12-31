import { whenSeen } from "./when-seen";

/**
 * The sizes of an M3 carousel (m3.material.io/components/carousel). The list itself is a row
 * that scrolls and snaps, so it works without this file. With it the item in front is large,
 * the ones beside it are smaller, and each grows or shrinks into its next size as the row moves.
 *
 * Nothing runs per frame. How everything stands is worked out once for each place where the row
 * can rest, and a scroll timeline goes through these looks. An item never changes its real
 * size, which would lay out the page again. Two boxes that move against each other cut it off.
 */

/** From the front: `--large` is also what an item measures. Zero for a size that is not used. */
const SIZES = ["--large", "--second", "--third", "--fourth"];
/** An item that is this close to the front is there, in steps of one item. */
const CLOSE = 0.15;
/** On the way to an item: near enough for what waits for it. */
const THERE = 0.02;
/** Without a scroll event for this long, the row is at rest. */
const REST_MS = 120;

/** Chrome 115 and Safari 26 have it. */
interface TimelineWindow { ScrollTimeline?: new (options: { source: Element; axis: "inline" }) => AnimationTimeline }
interface Place { left: number; width: number }
/** A part of an item, what it looks like for each place where the row can rest, and how it gets from there to the next one. */
type Part = [element: HTMLElement, looks: Record<string, string[]>, easing?: string[]];
/** The name on a strip goes at once and comes back at the end. The picture does the opposite. */
const [EARLY, LATE] = ["cubic-bezier(.2, .6, .3, 1)", "cubic-bezier(.7, 0, .8, .4)"];

export interface Carousel {
  /** Brings an item to the front, `now` without a motion. */
  show: (index: number, now?: boolean) => void;
  stop: () => void;
}
const carousels = new WeakMap<Element, { items: Element[]; show: Carousel["show"] }>();

/** At once, for an item of a carousel that opens its page or is come back to. */
export function bringToFront(element: Element) {
  const carousel = carousels.get(element.closest("[data-carousel]") ?? element);
  carousel?.show(carousel.items.findIndex((item) => item.contains(element)), true);
}

/** False for what waits beside the front item of a carousel. */
export const isInFront = (element: Element) => !element.closest("[data-carousel] > :not([data-front])");

/** Where every item stands when the row rests with this one in front. At the end the small ones are before it, so the row is always full. */
function placesAt(front: number, count: number, sizes: readonly number[], gap: number, edge: number): Place[] {
  const first = Math.min(front, count - sizes.length);
  const shifted = sizes.length - (front - first);
  const small = sizes[sizes.length - 1];
  let left = 0;
  const shown = [...sizes.slice(shifted).reverse(), ...sizes.slice(0, shifted)].map((width) => {
    const place = { left, width };
    left += width + gap;
    return place;
  });
  // The others wait just outside, one behind the other.
  return Array.from({ length: count }, (_, index) => shown[index - first] ?? { left: index < first ? -small - edge : left - gap + edge, width: small });
}

/**
 * The parts of an item are marked with `data-carousel-part`: "window" cuts off its right side,
 * "card" in it the left one. Beside the front an item is a narrow strip: "form" and "photo" stand
 * small at its foot then, `--rim` away from its edges, without what is "shown" in front, and "strip" is its name. `onChange` gets the
 * item that is in front, or on its way there.
 */
export function mountCarousel(list: HTMLElement, onChange: (index: number) => void): Carousel {
  const items = Array.from(list.children) as HTMLElement[];
  const last = items.length - 1;
  const grows = matchMedia("(prefers-reduced-motion: no-preference) and (scripting: enabled)");
  const { ScrollTimeline } = window as unknown as TimelineWindow;
  let parts: Part[] = [];
  let animations: Animation[] = [];
  let gap = 0;
  /** From one item to the next. Zero until the first look at the sizes. */
  let step = 0;
  let end = 0;
  /** The size of the row that all of this was worked out for. */
  let measured = "";
  let current = -1;
  let front = 0;
  /** On its way to this one. What it passes does not count. */
  let goal: number | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  /** For each place where the row can rest: how every item stands. Empty when all of them have one size. */
  let rests: Place[][] = [];

  const linkOf = (index: number) => items[index]?.querySelector("a") ?? null;
  const setCurrent = (index: number) => {
    // A page opens out of the front item, so the others come to the front first.
    items.forEach((_, at) => linkOf(at)?.toggleAttribute("data-no-route-transition", rests.length > 0 && at !== index));
    if (index === current) return;
    current = index;
    onChange(index);
  };
  const letGo = () => { goal = null; };

  const read = () => {
    if (!step) return;
    const place = list.scrollLeft / step;
    if (!ScrollTimeline) animations.forEach((animation) => { animation.currentTime = place; });
    // Items of one size stop at the end of the row, and the last one does not get to the front.
    const atEnd = list.scrollLeft >= end - 1;
    const near = atEnd ? last : Math.min(last, Math.round(place));
    const now = (atEnd || Math.abs(place - near) < CLOSE) && (goal ?? near) === near ? near : -1;
    if (now !== front) {
      items[front]?.removeAttribute("data-front");
      items[now]?.setAttribute("data-front", "");
      front = now;
    }
    if (goal === null) setCurrent(near);
    else if (atEnd && goal === last || Math.abs(place - goal) < THERE) letGo();
  };

  /** Every part goes through its looks as the row scrolls. */
  const animate = () => {
    if (animations.length) return;
    const timing: KeyframeAnimationOptions = ScrollTimeline ? { timeline: new ScrollTimeline({ source: list, axis: "inline" }), fill: "both" } : { duration: last, fill: "both" };
    animations = parts.map(([element, looks, easing]) => element.animate(easing ? { ...looks, easing } : looks, timing));
    if (!ScrollTimeline) animations.forEach((animation) => { animation.pause(); animation.currentTime = list.scrollLeft / step; });
  };
  /** Until then, every part looks as it does when the row rests here. */
  const stand = (index: number) => {
    if (!animations.length) parts.forEach(([element, looks]) => Object.entries(looks).forEach(([name, values]) => element.style.setProperty(name, values[index])));
  };
  const clear = () => {
    animations.forEach((animation) => animation.cancel());
    parts.forEach(([element, looks]) => Object.keys(looks).forEach((name) => element.style.removeProperty(name)));
    animations = [];
    parts = [];
    rests = [];
  };

  const sizeOf = () => `${list.clientWidth} ${list.clientHeight}`;
  const measure = () => {
    const animated = animations.length > 0;
    clear();
    measured = sizeOf();
    const style = getComputedStyle(list);
    const edge = Number.parseFloat(style.paddingLeft) || 0;
    const room = list.clientWidth - edge * 2;
    if (Math.abs(Number.parseFloat(style.getPropertyValue("--room")) - room) > .5) list.style.setProperty("--room", `${room}px`);
    const sizes = SIZES.map((name) => Number.parseFloat(style.getPropertyValue(name)) || 0).filter(Boolean);
    const [large] = sizes;
    if (!large) return;
    gap = Number.parseFloat(style.columnGap) || 0;
    step = large + gap;
    end = list.scrollWidth - list.clientWidth;
    if (grows.matches && sizes.length > 1 && items.length >= sizes.length) {
      rests = items.map((_, index) => placesAt(index, items.length, sizes, gap, edge));
      const [art, rim] = ["--art", "--rim"].map((name) => Number.parseFloat(style.getPropertyValue(name)) || 0);
      items.forEach((item, index) => {
        const stands = rests.map((places) => places[index]);
        const isLarge = ({ width }: Place) => width === large;
        const add = (name: string, of: (element: HTMLElement) => Part[1], easing?: string[]) => item.querySelectorAll<HTMLElement>(`[data-carousel-part="${name}"]`).forEach((element) => parts.push([element, of(element), easing]));
        add("window", () => ({ translate: stands.map(({ left, width }, at) => `${left + width - large + (at - index) * step}px`) }));
        add("card", () => ({ translate: stands.map(({ width }) => `${large - width}px`) }));
        // Its middle is as far from the foot of the strip as from its sides.
        const small = ({ offsetLeft, offsetTop, offsetWidth }: HTMLElement) => ({
          translate: stands.map((place) => isLarge(place) ? "0px 0px" : `${place.width / 2 - offsetLeft - offsetWidth / 2}px ${tall - place.width / 2 - offsetTop - offsetWidth / 2}px`),
          scale: stands.map((place) => isLarge(place) ? "1" : `${(place.width - rim * 2) / art}`),
        });
        const tall = item.offsetHeight;
        add("form", small);
        add("photo", small);
        add("shown", () => ({ opacity: stands.map((place) => isLarge(place) ? "1" : "0") }), stands.map((place) => isLarge(place) ? EARLY : LATE));
        add("strip", () => ({ translate: stands.map(({ width }) => `calc(${Math.min(width, sizes[1]) / 2}px - 50%)`), opacity: stands.map((place) => isLarge(place) ? "0" : "1") }), stands.map((place) => isLarge(place) ? LATE : EARLY));
      });
      if (animated) animate();
    }
  };

  const show = (index: number, now = false) => {
    if (index < 0 || index > last) return;
    if (!now) animate();
    else if (measured !== sizeOf()) measure();
    letGo();
    if (!now) goal = index;
    setCurrent(index);
    stand(index);
    list.scrollTo({ left: index * step, behavior: now || !grows.matches ? "instant" : "smooth" });
    if (now) read();
  };

  const rest = () => { letGo(); read(); };
  const onScroll = () => {
    read();
    clearTimeout(timer);
    timer = setTimeout(rest, REST_MS);
  };
  const indexOf = (event: Event) => items.findIndex((item) => item.contains(event.target as Node));
  const onFocus = (event: FocusEvent) => { if ((event.target as Element).matches(":focus-visible")) show(indexOf(event)); };
  const onClick = (event: MouseEvent) => {
    const index = indexOf(event);
    // Enter opens a link from anywhere, and a click with one of these keys opens a new tab.
    if (index < 0 || !rests.length || index === current || !event.detail || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    // A strip becomes the poster. The next press opens that.
    event.preventDefault();
    show(index);
  };
  const onKey = (event: KeyboardEvent) => {
    const from = indexOf(event);
    const to = ({ ArrowRight: from + 1, ArrowLeft: from - 1, Home: 0, End: last } as Record<string, number | undefined>)[event.key];
    if (to === undefined || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    linkOf(to)?.focus({ preventScroll: true });
    show(to);
  };
  const fit = () => {
    const index = current;
    measure();
    stand(index);
    list.scrollTo({ left: index * step, behavior: "instant" });
    read();
  };
  // An animated part is a layer of its own, and to make that many costs frames. So the row waits until it is seen
  // and neither the page nor the row itself is just arriving, or until a pointer comes to it.
  let waiting: ReturnType<typeof setTimeout> | undefined;
  const prepare = () => {
    if (document.documentElement.dataset.routeTransition || list.getAnimations().length) waiting = setTimeout(prepare, REST_MS);
    else animate();
  };
  const stopLooking = whenSeen(list, prepare);
  items.forEach((item, at) => item.toggleAttribute("data-front", at === front));
  setCurrent(front);
  // It starts with the first size, so nothing is measured before the browser draws this part of the page.
  const resize = new ResizeObserver(() => { if (measured !== sizeOf()) fit(); });
  resize.observe(list);
  grows.addEventListener("change", fit);
  list.addEventListener("scroll", onScroll, { passive: true });
  list.addEventListener("focusin", onFocus);
  list.addEventListener("click", onClick);
  list.addEventListener("keydown", onKey);
  list.addEventListener("pointerenter", animate);
  list.addEventListener("wheel", letGo, { passive: true });
  list.addEventListener("touchstart", letGo, { passive: true });
  carousels.set(list, { items, show });
  return {
    show,
    stop: () => {
      clearTimeout(timer);
      clearTimeout(waiting);
      stopLooking();
      resize.disconnect();
      clear();
      grows.removeEventListener("change", fit);
      list.removeEventListener("scroll", onScroll);
      list.removeEventListener("focusin", onFocus);
      list.removeEventListener("click", onClick);
      list.removeEventListener("keydown", onKey);
      list.removeEventListener("pointerenter", animate);
      list.removeEventListener("wheel", letGo);
      list.removeEventListener("touchstart", letGo);
      carousels.delete(list);
    },
  };
}
