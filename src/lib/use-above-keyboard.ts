import { useEffect, useState } from "react";

/** Style that keeps the footer of a tall sheet above the on-screen keyboard. */
export function useAboveKeyboard() {
  const [inset, setInset] = useState(0);
  useEffect(() => {
    const viewport = window.visualViewport;
    const resize = () =>
      setInset(
        viewport ? Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop) : 0,
      );
    viewport?.addEventListener("resize", resize);
    viewport?.addEventListener("scroll", resize);
    resize();
    return () => {
      viewport?.removeEventListener("resize", resize);
      viewport?.removeEventListener("scroll", resize);
    };
  }, []);
  return inset > 0
    ? {
        bottom: inset,
        height: `calc(100dvh - ${inset}px)`,
        transform: "none",
        paddingBottom: 0,
      }
    : undefined;
}
