/** Less than this is what the on-screen keyboard leaves of a telephone. */
const SHORT = 480;
/** Bars of the browser that come and go change the height by less than this. */
const KEYBOARD = 120;

const noKeyboard = ["button", "checkbox", "color", "file", "radio", "range", "reset", "submit"];

/** What makes the on-screen keyboard open. */
const isField = (el: Element | null): el is HTMLInputElement | HTMLTextAreaElement =>
  el instanceof HTMLTextAreaElement ||
  (el instanceof HTMLInputElement && !noKeyboard.includes(el.type));

/**
 * Tells the styles that the on-screen keyboard took most of the screen, so that what is not needed
 * to write steps aside (`typing:` in styles.css). Where the keyboard covers the page instead of
 * shrinking it (iPhone), also gives the part still in view.
 */
export function watchTyping() {
  const root = document.documentElement;
  const viewport = window.visualViewport;
  let height = window.innerHeight;

  const center = () =>
    requestAnimationFrame(() => {
      const field = document.activeElement;
      if (!isField(field) || !("typing" in root.dataset)) return;
      const tall = field.offsetHeight > height / 3;
      field.scrollIntoView({ block: tall ? "nearest" : "center", behavior: "instant" });
    });

  const check = () => {
    const before = height;
    const typed = isField(document.activeElement);
    // Zooming in also makes the visible part smaller: that is not a keyboard.
    height = Math.round(viewport ? viewport.height * viewport.scale : window.innerHeight);
    const over = typed && window.innerHeight - height > KEYBOARD;
    const typing = typed && height < SHORT;
    const started = typing && !("typing" in root.dataset);
    root.toggleAttribute("data-typing", typing);
    root.toggleAttribute("data-keyboard-over", over);
    if (over && viewport) {
      root.style.setProperty("--visible-top", `${viewport.offsetTop}px`);
      root.style.setProperty("--visible-height", `${viewport.height}px`);
      const below = window.innerHeight - viewport.offsetTop - viewport.height;
      root.style.setProperty("--keyboard", `${Math.max(0, below)}px`);
    }
    if (started || (typing && height < before)) center();
  };

  const onFocus = (e: FocusEvent) => {
    if (!isField(e.target as Element)) return;
    check();
    center();
  };
  // Waits for the tap to end: coming back at once would take the button from under the finger.
  let timer = 0;
  const onBlur = () => {
    clearTimeout(timer);
    timer = window.setTimeout(check, 250);
  };

  viewport?.addEventListener("resize", check);
  viewport?.addEventListener("scroll", check);
  window.addEventListener("resize", check);
  document.addEventListener("focusin", onFocus);
  document.addEventListener("focusout", onBlur);
  return () => {
    clearTimeout(timer);
    viewport?.removeEventListener("resize", check);
    viewport?.removeEventListener("scroll", check);
    window.removeEventListener("resize", check);
    document.removeEventListener("focusin", onFocus);
    document.removeEventListener("focusout", onBlur);
  };
}
