import { useRef } from "react";
import { useRouter } from "@tanstack/react-router";
import { sheetOf } from "@/lib/page-path";

/** Back to Comunidade, which is under the sheet even when it was opened by its address. */
export function useCloseSheet() {
  const router = useRouter();
  const leaving = useRef<unknown>(null);
  return () => {
    const { location } = router.state;
    // Already on the way out: a second tap does not go back twice.
    if (leaving.current === location || !sheetOf(location.pathname)) return;
    leaving.current = location;
    if (location.state.over) router.history.back();
    else void router.navigate({ to: "/comunidade", replace: true, resetScroll: false });
  };
}
