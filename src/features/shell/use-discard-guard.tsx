import { useCallback, useState } from "react";
import { useBlocker, useRouter } from "@tanstack/react-router";
import { Confirm } from "@/components/Confirm";
import { overlays } from "@/lib/overlays";
import { pagePath } from "@/lib/page-path";

/** Asks before losing what was not saved, when leaving the page or changing to another tab. */
export function useDiscardGuard(dirty: boolean) {
  const router = useRouter();
  /** What was about to happen, waiting for the answer. */
  const [pending, setPending] = useState<(() => void) | null>(null);
  const guard = useCallback(
    (next: () => void) => (dirty ? setPending(() => next) : next()),
    [dirty],
  );
  useBlocker({
    shouldBlockFn: ({ current, next, action }) => {
      // Something open over the page closes first: see App.tsx.
      if (!dirty || overlays.any() || pagePath(current.pathname) === pagePath(next.pathname))
        return false;
      // Refused at once and repeated after the answer, so the address never changes before it.
      setPending(() => () => {
        if (action === "BACK") router.history.back({ ignoreBlocker: true });
        else
          void router.navigate({
            to: next.pathname,
            search: next.search,
            replace: action === "REPLACE",
            ignoreBlocker: true,
          });
      });
      return true;
    },
    enableBeforeUnload: () => dirty,
  });
  const question = (
    <Confirm
      open={pending !== null}
      title="Descartar alterações?"
      body="As mudanças que ainda não foram salvas serão perdidas."
      action="Descartar"
      keep="Continuar editando"
      danger
      onCancel={() => setPending(null)}
      onConfirm={() => {
        setPending(null);
        pending?.();
      }}
    />
  );
  return { guard, question };
}
