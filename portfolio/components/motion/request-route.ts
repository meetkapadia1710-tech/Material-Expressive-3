/**
 * Goes to another page the way a link does, with the page change that belongs to it.
 * `push` is the plain way, for the moment before the motion runtime has loaded.
 */
export function requestRoute(href: string, push: (href: string) => void) {
  const unanswered = window.dispatchEvent(new CustomEvent<string>("portfolio:route-request", { detail: href, cancelable: true }));
  if (unanswered) push(href);
}
