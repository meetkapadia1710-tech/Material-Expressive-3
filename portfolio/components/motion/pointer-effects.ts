import { frame, cancelFrame } from "framer-motion";
import { createPointerTracker } from "@/lib/pointer-tracker";

/**
 * What may follow the mouse: something that leans in a still box (`data-lean`, and `data-lean-part`
 * on it when it is not the first one in there. What it holds may stay behind: `data-lean-hold`) and a light
 * in a large card (`data-light`, an empty element in it). See M3E_MOTION.md. The loader's
 * button is the last one that leans too, because the loader stays as it is.
 * Only what moves gets a style: one on the card or the box would restyle all inside it.
 * DOM subscriptions preserve server-rendered content and do not render React on movement.
 */
export function mountPointerEffects() {
  const tracker = createPointerTracker({
    view: window, document,
    schedule: (callback) => { frame.update(callback); },
    cancel: (callback) => cancelFrame(callback),
    observe: (callback) => { const observer = new IntersectionObserver((entries) => entries.forEach((entry) => callback(entry.target, entry.isIntersecting))); return observer; },
  });
  const registrations = new Map<HTMLElement, () => void>();
  const selector = "[data-light], [data-lean], .intro-loader-skip";
  /** From one side to the other. Half of it is as far as something leans. */
  const LEAN_PX = 12, SKIP_PX = 6;
  function register(marked: HTMLElement) {
    const kind = marked.matches("[data-light]") ? "card" : marked.matches("[data-lean]") ? "lean" : "magnetic";
    const element = kind === "card" ? marked.parentElement : marked;
    const reach = kind === "lean" ? Number(marked.dataset.lean) || LEAN_PX : SKIP_PX;
    const moving = kind === "lean" ? marked.querySelector<HTMLElement>("[data-lean-part]") ?? marked.querySelector<HTMLElement>(":scope > :not([data-lean-still])") : marked;
    const held = kind === "lean" ? moving?.querySelector<HTMLElement>("[data-lean-hold]") : null;
    if (!element || !moving || registrations.has(element)) return;
    // Beside the element, not above it: a rule for what is inside a box restyles all of that.
    const styled = kind === "lean" ? moving : element;
    styled.dataset.pointerEffect = kind;
    const unsubscribe = tracker.subscribe(element, (sample, immediate) => {
      moving.toggleAttribute("data-pointer-reset", immediate);
      held?.toggleAttribute("data-pointer-reset", immediate);
      const follows = sample && !element.matches(":focus-visible") && !element.querySelector(":focus-visible");
      moving.toggleAttribute("data-pointer-active", Boolean(follows));
      if (follows) {
        const x = kind === "card" ? sample.x : (sample.x / sample.width - 0.5) * reach;
        const y = kind === "card" ? sample.y : (sample.y / sample.height - 0.5) * reach;
        moving.style.translate = `${x.toFixed(2)}px ${y.toFixed(2)}px`;
        if (held) held.style.translate = `${(-x).toFixed(2)}px ${(-y).toFixed(2)}px`;
      // A light fades out where it is.
      } else if (kind !== "card" || immediate) for (const part of [moving, held]) part?.style.removeProperty("translate");
    });
    registrations.set(element, () => { unsubscribe(); delete styled.dataset.pointerEffect; moving.removeAttribute("data-pointer-reset"); });
  }
  const scan = (root: ParentNode) => root.querySelectorAll<HTMLElement>(selector).forEach(register);
  scan(document);
  const addedNodesQueue: Node[] = [];
  let updateScheduled = false;
  const mutations = new MutationObserver((records) => {
    for (const record of records) {
      for (let i = 0; i < record.addedNodes.length; i++) {
        addedNodesQueue.push(record.addedNodes[i]);
      }
    }
    if (updateScheduled) return;
    updateScheduled = true;
    requestAnimationFrame(() => {
      updateScheduled = false;
      registrations.forEach((dispose, element) => {
        if (!element.isConnected) {
          dispose();
          registrations.delete(element);
        }
      });
      const nodes = addedNodesQueue.splice(0, addedNodesQueue.length);
      for (const node of nodes) {
        if (node instanceof HTMLElement) {
          if (node.matches(selector)) register(node);
          node.querySelectorAll<HTMLElement>(selector).forEach(register);
        }
      }
    });
  });
  mutations.observe(document.body, { childList: true, subtree: true });
  return () => { mutations.disconnect(); registrations.forEach((dispose) => dispose()); registrations.clear(); tracker.destroy(); };
}
