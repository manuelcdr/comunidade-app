import { useState, type FormEvent, type ReactNode } from "react";
import { Confirm } from "@/components/Confirm";
import { ErrorText } from "@/components/ErrorText";
import { SheetFooter } from "@/components/SheetFooter";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from "@/components/ui/drawer";
import { cn } from "@/lib/utils";

/**
 * Sheet for a few short answers, where a page would be too much: internal scroll, fixed Cancel/Save
 * and guarded discard. Tall (94%), unless `compact`.
 */
export function FormSheet({
  title,
  eyebrow,
  description,
  dirty,
  valid = true,
  fresh,
  submitLabel,
  error,
  compact,
  children,
  onSubmit,
  onClose,
}: {
  title: string;
  eyebrow?: string | undefined;
  description?: string;
  dirty: boolean;
  valid?: boolean;
  /** May be saved as it is: something new, or a form that explains what is missing. */
  fresh?: boolean;
  submitLabel: string;
  /** Why it could not be saved. Shown beside the buttons, so it is never out of sight. */
  error?: string;
  /** One or two fields: only as tall as they are. */
  compact?: boolean;
  children: ReactNode;
  onSubmit: () => void;
  onClose: () => void;
}) {
  const [discard, setDiscard] = useState(false);
  const requestClose = () => {
    if (discard) return;
    if (dirty) setDiscard(true);
    else onClose();
  };
  return (
    <>
      <Drawer
        open
        onOpenChange={(open) => !open && requestClose()}
        shouldScaleBackground={false}
        autoFocus={false}
      >
        {/* clip, not hidden: the drawer has a backdrop below the screen, and moving the focus
            would scroll "hidden" content down to it. */}
        <DrawerContent
          className={cn("mx-auto max-h-[94dvh] max-w-xl overflow-clip", !compact && "h-[94dvh]")}
          onEscapeKeyDown={(e) => {
            e.preventDefault();
            requestClose();
          }}
        >
          <div className="shrink-0 pb-3 pl-5 pr-16 pt-3 typing:hidden">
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
          <form
            noValidate
            className="flex min-h-0 flex-1 flex-col"
            onSubmit={(e: FormEvent) => {
              e.preventDefault();
              onSubmit();
            }}
          >
            <div
              className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-5 pb-6 pt-1 typing:pt-4"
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
