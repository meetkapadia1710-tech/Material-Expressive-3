/**
 * How long a finger rests on something in the page before that shows a press. Android waits too
 * (`ViewConfiguration.getTapTimeout`, 100 ms) wherever the content scrolls: most touches there
 * begin a scroll, and one that begins with work for a press begins with lost frames.
 * A quick tap does not wait: it shows its press when the finger lifts. 80 ms is our choice.
 */
export const TOUCH_PRESS_DELAY_MS = 80;

/** The bars and an open dialog's head stay where they are: a touch there is a press. */
export const mayScroll = (element: Element) => !element.closest("[data-fixed-ui], dialog > header");
