import { useCallback } from "react";
import { useRouter } from "@tanstack/react-router";

/** Page being left after saving, which may also take away the access to it: see `PageGate`. */
let leaving: unknown;

/** Returns to where the person came from or, in a page opened by its address, to the one above. */
export function useGoBack(parent: string) {
  const router = useRouter();
  return useCallback(
    ({ saved = false }: { /** Nothing to lose: does not ask. */ saved?: boolean } = {}) => {
      if (saved) {
        if (leaving === router.state.location) return;
        leaving = router.state.location;
      }
      if (router.history.canGoBack() && !router.state.location.state.spare)
        router.history.back({ ignoreBlocker: saved });
      else void router.navigate({ to: parent, replace: true, ignoreBlocker: saved });
    },
    [router, parent],
  );
}
