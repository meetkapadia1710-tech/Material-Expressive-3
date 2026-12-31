"use client";

import { Fragment, useEffect, useRef } from "react";

/** The first word gets its color here, in screens from the top, and the last one when the end of the text is there. */
const [START, END] = [0.86, 0.62];

/**
 * A text in large letters whose words get their full color one after the other while the page is read. Once: what
 * was read stays. A text that is on the screen when the page opens has all of its color, as it does without
 * scripts and with reduced motion. The stylesheet gives `[data-ahead]` its paler color.
 */
export function FillingText({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const paragraph = ref.current!;
    const words = Array.from(paragraph.children) as HTMLElement[];
    const full = () => words.forEach((word) => word.removeAttribute("data-ahead"));
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || paragraph.getBoundingClientRect().top < innerHeight) return;
    let filled = 0;
    let frame = 0;
    words.forEach((word) => word.setAttribute("data-ahead", ""));
    const read = () => {
      frame = 0;
      const { top, height } = paragraph.getBoundingClientRect();
      const share = (innerHeight * START - top) / (height + innerHeight * (START - END));
      for (const end = Math.min(words.length, Math.ceil(share * words.length)); filled < end; filled += 1) words[filled].removeAttribute("data-ahead");
      if (filled === words.length) stop();
    };
    const onScroll = () => { frame ||= requestAnimationFrame(read); };
    // Only while it can be seen, or was jumped over.
    const observer = new IntersectionObserver(([{ isIntersecting, boundingClientRect }]) => {
      removeEventListener("scroll", onScroll);
      if (isIntersecting) addEventListener("scroll", onScroll, { passive: true });
      if (isIntersecting || boundingClientRect.bottom < 0) onScroll();
    });
    const stop = () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      removeEventListener("scroll", onScroll);
      removeEventListener("beforeprint", full);
    };
    observer.observe(paragraph);
    addEventListener("beforeprint", full);
    return () => { stop(); full(); };
  }, [text]);
  return <p ref={ref} className={className}>{text.split(" ").map((word, index) => <Fragment key={index}>{index ? " " : null}<span>{word}</span></Fragment>)}</p>;
}
