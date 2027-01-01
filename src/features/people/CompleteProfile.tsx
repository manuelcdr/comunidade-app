import { useState } from "react";
import { ChevronRight, UserPen } from "lucide-react";
import { findPerson } from "@/domain/people";
import { PersonFormSheet } from "@/features/people/PersonFormSheet";
import { useApp } from "@/store/hooks";

/** Asks whoever was registered by somebody else to check the data and choose what to show. */
export function CompleteProfile() {
  const { people, viewer } = useApp();
  const [open, setOpen] = useState(false);
  if (!findPerson(people, viewer)?.incomplete) return null;
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mb-3 flex min-h-16 w-full items-center gap-3 rounded-2xl border border-primary/40 bg-primary/10 px-4 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <UserPen aria-hidden className="h-6 w-6 shrink-0 text-primary" />
        <span className="min-w-0 flex-1">
          <span className="block text-base font-bold leading-tight">Complete seu cadastro</span>
          <span className="block text-sm">Escolha sua foto e o que as outras pessoas veem.</span>
        </span>
        <ChevronRight aria-hidden className="h-5 w-5 shrink-0" />
      </button>
      {open && <PersonFormSheet personId={viewer} onClose={() => setOpen(false)} />}
    </>
  );
}
