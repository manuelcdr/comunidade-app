import { useEffect, type ReactNode } from "react";
import type { GroupState } from "@/domain/types";
import { SheetFooter } from "@/components/SheetFooter";
import { Button } from "@/components/ui/button";

/** What every tab of "Gerenciar grupo" receives. */
export interface ManageTabProps {
  group: GroupState;
  /** Tells the page that leaving now would lose something. */
  setDirty: (dirty: boolean) => void;
}

/** One tab with its own save. */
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
      <div className="flex-1 space-y-5 px-5 pb-8 pt-4">{children}</div>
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
