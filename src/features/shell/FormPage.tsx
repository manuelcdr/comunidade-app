import { useEffect, useRef, type FormEvent, type ReactNode } from "react";
import { ErrorText } from "@/components/ErrorText";
import { SheetFooter } from "@/components/SheetFooter";
import { Button } from "@/components/ui/button";
import { InnerPage } from "@/features/shell/InnerPage";
import { useDiscardGuard } from "@/features/shell/use-discard-guard";

/** Page to fill in: one save, always in view, and a question before losing what was typed. */
export function FormPage({
  parent,
  title,
  description,
  dirty,
  valid = true,
  fresh,
  submitLabel,
  top,
  tab,
  intro,
  inner,
  error,
  children,
  onSubmit,
}: {
  parent: string;
  title: string;
  description?: string;
  dirty: boolean;
  valid?: boolean;
  /** May be saved as it is: something new, or a form that explains what is missing. */
  fresh?: boolean;
  submitLabel: string;
  /** Tabs, always in view. */
  top?: ReactNode;
  /** Section in view, when `top` has tabs: each one opens at its beginning. */
  tab?: string;
  /** Step before the form, under the same title ("Como deseja começar?"). */
  intro?: ReactNode;
  /** View shown in place of the form (choosing people), keeping what was typed. */
  inner?: ReactNode;
  /** Why it could not be saved. Shown beside the button, so it is never out of sight. */
  error?: string;
  children: ReactNode;
  onSubmit: () => void;
}) {
  const { question } = useDiscardGuard(dirty);
  const shown = useRef(tab);
  useEffect(() => {
    if (shown.current === tab) return;
    shown.current = tab;
    window.scrollTo(0, 0);
  }, [tab]);
  return (
    <InnerPage parent={parent} title={title} top={!intro && top} replaced={Boolean(inner)}>
      {inner}
      {!inner && intro}
      <form
        noValidate
        className={inner || intro ? "hidden" : "flex flex-1 flex-col"}
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          onSubmit();
        }}
      >
        <div className="flex-1 space-y-5 px-5 pb-8 pt-4">
          {description && <p className="text-sm text-muted-foreground">{description}</p>}
          {children}
        </div>
        <SheetFooter>
          <ErrorText className="pb-3">{error}</ErrorText>
          <Button
            type="submit"
            disabled={!valid || !(dirty || fresh)}
            className="h-11 w-full rounded-xl font-bold"
          >
            {submitLabel}
          </Button>
        </SheetFooter>
      </form>
      {question}
    </InnerPage>
  );
}
