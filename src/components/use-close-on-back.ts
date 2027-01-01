import { useEffect, useRef } from "react";
import { useRouter } from "@tanstack/react-router";
import { overlays } from "@/lib/overlays";

declare module "@tanstack/react-router" {
  interface HistoryState {
    /** Repeats the address before it, only so that "back" has somewhere to go. */
    spare?: boolean;
  }
}

/** While open, the "back" of the phone calls `close` instead of leaving the page. */
export function useCloseOnBack(open: boolean, close: () => void) {
  const router = useRouter();
  const latest = useRef(close);
  useEffect(() => {
    latest.current = close;
  });
  useEffect(() => {
    if (!open) return;
    // On the first page of the visit, "back" would leave the app before anyone could stop it.
    if (!router.history.canGoBack())
      void router.navigate({
        to: ".",
        search: true,
        state: (s) => ({ ...s, spare: true }),
        resetScroll: false,
      });
    return overlays.add(() => latest.current());
  }, [open, router]);
}
