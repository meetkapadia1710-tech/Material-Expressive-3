const signs: Record<string, string> = {
  "⌘": "M15 6v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3",
  "↵": "M9 10l-5 5 5 5M20 4v7a4 4 0 0 1-4 4H4",
};

/**
 * What stands on a key. The site's font has no sign for some keys. As text, a phone looks
 * for them in all of its fonts, which took longer than the rest of the sheet they are in.
 */
export function KeyText({ children }: { children: string }) {
  return <span>{Array.from(children, (sign) => signs[sign]
    ? <svg key={sign} className="m3-key-sign" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" role="img" aria-label={sign}><path d={signs[sign]} /></svg>
    : sign)}</span>;
}
