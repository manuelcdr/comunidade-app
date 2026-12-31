import { useLayoutEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Confirm } from "@/components/Confirm";
import { ErrorText } from "@/components/ErrorText";
import { SheetFooter } from "@/components/SheetFooter";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from "@/components/ui/drawer";
import { useAboveKeyboard } from "@/lib/use-above-keyboard";

/** Tall sheet (94%) for forms: internal scroll, fixed Cancel/Save and guarded discard. */
export function FormSheet({
  title,
  eyebrow,
  description,
  dirty,
  valid = true,
  fresh,
  submitLabel,
  top,
  tab,
  intro,
  inner,
  onInnerClose,
  error,
  children,
  onSubmit,
  onClose,
  blockClose,
}: {
  title: string;
  eyebrow?: string | undefined;
  description?: string;
  dirty: boolean;
  valid?: boolean;
  /** May be saved as it is: something new, or a form that explains what is missing. */
  fresh?: boolean;
  submitLabel: string;
  /** Fixed area under the title (tabs). */
  top?: ReactNode;
  /** Section in view, when `top` has tabs: each one opens at its beginning. */
  tab?: string;
  /** Step before the form, under the same title ("Como deseja começar?"). */
  intro?: ReactNode;
  /** View shown in place of the form (choosing people), keeping what was typed. */
  inner?: ReactNode;
  onInnerClose?: () => void;
  /** Why it could not be saved. Shown beside the buttons, so it is never out of sight. */
  error?: string;
  children: ReactNode;
  onSubmit: () => void;
  onClose: () => void;
  /** An inner dialog is open: gestures on the sheet must not close it. */
  blockClose?: boolean;
}) {
  const [discard, setDiscard] = useState(false);
  const aboveKeyboard = useAboveKeyboard();
  const body = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (body.current) body.current.scrollTop = 0;
  }, [tab]);
  const requestClose = () => {
    if (blockClose || discard) return;
    if (inner) return onInnerClose?.();
    if (dirty) setDiscard(true);
    else onClose();
  };
  return (
    <>
      <Drawer
        open
        onOpenChange={(open) => !open && requestClose()}
        shouldScaleBackground={false}
        repositionInputs={false}
        autoFocus={false}
      >
        {/* clip, not hidden: the drawer has a backdrop below the screen, and moving the focus
            would scroll "hidden" content down to it. */}
        <DrawerContent
          className="mx-auto h-[94dvh] max-h-[94dvh] max-w-xl overflow-clip"
          style={aboveKeyboard}
          onEscapeKeyDown={(e) => {
            e.preventDefault();
            requestClose();
          }}
        >
          {inner}
          <div className={inner ? "sr-only" : "shrink-0 px-5 pb-3 pt-3"}>
            {eyebrow && (
              <p className="truncate text-xs font-bold uppercase tracking-wide text-muted-foreground">
                {eyebrow}
              </p>
            )}
            <DrawerTitle className="font-display text-2xl font-semibold leading-tight">
              {title}
            </DrawerTitle>
            <DrawerDescription className={description ? "mt-1" : "sr-only"}>
              {description ?? title}
            </DrawerDescription>
          </div>
          {!inner && intro}
          <form
            noValidate
            className={inner || intro ? "hidden" : "flex min-h-0 flex-1 flex-col"}
            onSubmit={(e: FormEvent) => {
              e.preventDefault();
              onSubmit();
            }}
          >
            {top}
            <div
              ref={body}
              className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-5 pb-6 pt-1"
              data-vaul-no-drag
            >
              {children}
            </div>
            <SheetFooter>
              <ErrorText className="pb-3">{error}</ErrorText>
              <div className="grid grid-cols-[1fr_1.6fr] gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={requestClose}
                  className="h-11 rounded-xl font-bold"
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  disabled={!valid || !(dirty || fresh)}
                  className="h-11 rounded-xl px-2 font-bold"
                >
                  {submitLabel}
                </Button>
              </div>
            </SheetFooter>
          </form>
        </DrawerContent>
      </Drawer>
      <Confirm
        open={discard}
        title="Descartar alterações?"
        body="As mudanças que ainda não foram salvas serão perdidas."
        action="Descartar"
        keep="Continuar editando"
        danger
        onCancel={() => setDiscard(false)}
        onConfirm={onClose}
      />
    </>
  );
}
