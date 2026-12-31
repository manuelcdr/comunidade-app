import { useNavigate, useSearch } from "@tanstack/react-router";
import type { EntryKind } from "@/domain/types";
import { TestNotice } from "@/features/demo/TestNotice";
import { EntryFlow } from "@/features/entry/public/EntryFlow";
import { PublicPage } from "@/features/entry/public/PublicPage";
import { useApp } from "@/store/hooks";

/** One of the ways in. The step is in the address, so the back button of the phone goes back one. */
export function EntryPage({ kind }: { kind: EntryKind }) {
  const { settings, entrySetup } = useApp();
  const { passo = 0 } = useSearch({ strict: false });
  const navigate = useNavigate();
  return (
    <PublicPage>
      {settings.modules[kind] ? (
        <EntryFlow
          kind={kind}
          config={entrySetup[kind]}
          step={passo}
          notice={<TestNotice />}
          onStep={(step, replace) =>
            void navigate({
              to: ".",
              search: step ? { passo: step } : {},
              replace: Boolean(replace),
            })
          }
        />
      ) : (
        <p className="overflow-y-auto p-4 text-base">
          Esta página não está em uso. Fale com alguém da comunidade para participar.
        </p>
      )}
    </PublicPage>
  );
}
