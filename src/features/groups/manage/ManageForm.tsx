import { useEffect, type ReactNode } from "react";
import type { GroupState } from "@/domain/types";
import { SheetFooter } from "@/components/SheetFooter";
import { Button } from "@/components/ui/button";

/** What every tab of "Gerenciar grupo" receives. */
export interface ManageTabProps {
  group: GroupState;
  /** Tells the sheet that leaving now would lose something. */
  setDirty: (dirty: boolean) => void;
}

/** One tab with its own scroll and its own save. */
export function ManageForm({
  changed,
  valid = true,
  setDirty,
  onSave,
  children,
}: {
  changed: boolean;
  valid?: boolean;
  setDirty: (dirty: boolean) => void;
  onSave: () => void;
  children: ReactNode;
}) {
  useEffect(() => setDirty(changed), [changed, setDirty]);
  return (
    <>
      <div
        className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-5 pb-6"
        data-vaul-no-drag
      >
        {children}
      </div>
      <SheetFooter>
        <Button
          type="button"
          className="h-11 w-full rounded-xl font-bold"
          disabled={!changed || !valid}
          onClick={onSave}
        >
          Salvar alterações
        </Button>
      </SheetFooter>
    </>
  );
}
