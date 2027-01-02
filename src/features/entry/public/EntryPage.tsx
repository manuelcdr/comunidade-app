import { useCallback, useRef } from "react";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { isWayOpen } from "@/domain/entry";
import type { EntryKind } from "@/domain/types";
import { TestNotice } from "@/features/demo/TestNotice";
import { EntryFlow } from "@/features/entry/public/EntryFlow";
import { PublicPage } from "@/features/entry/public/PublicPage";
import { useApp } from "@/store/hooks";

/** One of the ways in. The step is in the address, so the back button of the phone goes back one. */
export function EntryPage({ kind }: { kind: EntryKind }) {
  const app = useApp();
  const { passo = 0 } = useSearch({ strict: false });
  const navigate = useNavigate();
  const base = useRef(passo);

  /** One entry of the browser history for each step, so that every way of going back agrees. */
  const onStep = useCallback(
    async (step: number): Promise<void> => {
      const to = (n: number, replace = false) =>
        navigate({ to: ".", search: n ? { passo: n } : {}, replace });
      if (step === passo) return;
      if (step > passo) {
        for (let n = passo + 1; n <= step; n++) await to(n);
      } else if (step >= base.current) window.history.go(step - passo);
      else {
        // Opened in the middle: there is nothing of ours behind to go back to.
        await to(step, true);
        base.current = step;
      }
    },
    [navigate, passo],
  );
  return (
    <PublicPage>
      {isWayOpen(app, kind) ? (
        <EntryFlow
          kind={kind}
          config={app.entrySetup[kind]}
          step={passo}
          notice={<TestNotice />}
          onStep={onStep}
        />
      ) : (
        <p className="overflow-y-auto p-4 text-base">
          Esta página não está em uso. Fale com alguém da comunidade para participar.
        </p>
      )}
    </PublicPage>
  );
}
