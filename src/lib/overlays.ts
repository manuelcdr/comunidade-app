/**
 * What is open over the page (sheets, questions, the choice of people), from the first to the last.
 * The "back" of the phone closes the last one instead of leaving the page.
 */
const open: { close: () => void }[] = [];

export const overlays = {
  /** Returns how to take it out again. */
  add(close: () => void) {
    const entry = { close };
    open.push(entry);
    return () => {
      const at = open.indexOf(entry);
      if (at >= 0) open.splice(at, 1);
    };
  },
  any: () => open.length > 0,
  /** False when there was nothing to close. */
  closeLast() {
    const last = open.at(-1);
    last?.close();
    return Boolean(last);
  },
};
