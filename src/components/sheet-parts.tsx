import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Check, ChevronDown, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from "@/components/ui/drawer";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";

export const fieldLabel = "block text-sm font-bold";
export const fieldInput =
  "mt-1.5 h-11 min-w-0 rounded-xl bg-card text-base font-normal md:text-base";

/** Space taken by the on-screen keyboard, so fixed footers stay above it. */
export function useKeyboardInset() {
  const [inset, setInset] = useState(0);
  useEffect(() => {
    const viewport = window.visualViewport;
    const resize = () =>
      setInset(
        viewport ? Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop) : 0,
      );
    viewport?.addEventListener("resize", resize);
    viewport?.addEventListener("scroll", resize);
    resize();
    return () => {
      viewport?.removeEventListener("resize", resize);
      viewport?.removeEventListener("scroll", resize);
    };
  }, []);
  return inset;
}

export const keyboardStyle = (inset: number) =>
  inset > 0
    ? {
        bottom: inset,
        height: `calc(100dvh - ${inset}px)`,
        transform: "none",
        paddingBottom: 0,
      }
    : undefined;

export function Confirm({
  open,
  title,
  body,
  action,
  keep = "Voltar",
  danger,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  title: string;
  body: ReactNode;
  action: string;
  keep?: string;
  danger?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <AlertDialog open={open} onOpenChange={(o) => !o && onCancel()}>
      <AlertDialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] max-w-sm overflow-y-auto rounded-2xl">
        <AlertDialogHeader>
          <AlertDialogTitle className="font-display">{title}</AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="space-y-2 text-sm text-muted-foreground [&_ul]:text-left">{body}</div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="h-11 rounded-xl" onClick={onCancel}>
            {keep}
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className={cn(
              "h-11 rounded-xl font-bold",
              danger && "bg-destructive text-destructive-foreground hover:bg-destructive/90",
            )}
          >
            {action}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
  label,
}: {
  tabs: [T, string][];
  value: T;
  onChange: (t: T) => void;
  label?: string;
}) {
  if (tabs.length < 2) return null;
  return (
    <div
      role="tablist"
      aria-label={label}
      className="mx-5 mb-3 flex shrink-0 gap-1 rounded-xl bg-secondary p-1"
    >
      {tabs.map(([key, text]) => (
        <button
          key={key}
          role="tab"
          type="button"
          aria-selected={value === key}
          onClick={() => onChange(key)}
          className={cn(
            "min-h-11 min-w-0 flex-auto rounded-lg px-1 font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            tabs.length > 3 ? "text-xs min-[390px]:text-[13px]" : "text-sm",
            value === key ? "bg-card text-foreground shadow-sm" : "text-muted-foreground",
          )}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

export function SheetFooter({ children }: { children: ReactNode }) {
  return (
    <div
      className="shrink-0 border-t border-border bg-background px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-6px_12px_-10px_hsl(0_0%_0%/0.25)]"
      data-vaul-no-drag
    >
      {children}
    </div>
  );
}

/** Terracotta square mark used by every multiple choice. */
export function CheckMark({ on, round }: { on: boolean; round?: boolean }) {
  if (round)
    return (
      <span
        aria-hidden
        className={cn(
          "mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border-2",
          on ? "border-primary" : "border-selection-border",
        )}
      >
        {on && <span className="h-2.5 w-2.5 rounded-full bg-primary" />}
      </span>
    );
  return (
    <span
      aria-hidden
      className={cn(
        "grid h-6 w-6 shrink-0 place-items-center rounded-[7px] border-2",
        on
          ? "border-primary bg-primary text-selection-mark"
          : "border-selection-border bg-selection-surface",
      )}
    >
      {on && <Check className="h-4 w-4" strokeWidth={3} />}
    </span>
  );
}

/** Large option with title and explanation: one choice (radio) or several (checkbox). */
export function OptionCard({
  on,
  title,
  help,
  multiple,
  disabled,
  icon,
  onSelect,
}: {
  on: boolean;
  title: ReactNode;
  help?: ReactNode;
  multiple?: boolean;
  disabled?: boolean;
  icon?: ReactNode;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      role={multiple ? "checkbox" : "radio"}
      aria-checked={on}
      disabled={disabled}
      onClick={onSelect}
      className={cn(
        "flex min-h-12 w-full items-start gap-3 rounded-xl border p-3 text-left text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-55",
        on ? "border-primary bg-primary/5" : "border-border bg-card",
        icon && "items-center",
      )}
    >
      <CheckMark on={on} round={!multiple} />
      {icon}
      <span className="min-w-0 flex-1">
        <span className="block font-bold">{title}</span>
        {help && <span className="block text-muted-foreground">{help}</span>}
      </span>
    </button>
  );
}

export function SwitchRow({
  title,
  help,
  checked,
  disabled,
  onChange,
}: {
  title: string;
  help?: ReactNode;
  checked: boolean;
  disabled?: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label className="flex min-h-14 cursor-pointer items-center justify-between gap-3 rounded-xl border border-border bg-card p-3 text-sm">
      <span className="min-w-0">
        <span className="block font-bold">{title}</span>
        {help && <span className="block text-muted-foreground">{help}</span>}
      </span>
      <Switch checked={checked} disabled={disabled ?? false} onCheckedChange={onChange} />
    </label>
  );
}

/** Soft accordion shared by cards and sheets: opening one never closes the others. */
export function Disclosure({
  icon: Icon,
  label,
  children,
  className,
}: {
  icon: LucideIcon;
  label: string;
  children: ReactNode;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className={cn("border-t border-border/70", className)}>
      <Button
        type="button"
        variant="ghost"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="tap-target h-auto w-full justify-between rounded-none px-5 py-3 text-left text-sm font-bold text-foreground/80 hover:bg-transparent hover:text-foreground"
      >
        <span className="flex items-center gap-2.5">
          <Icon aria-hidden className="h-4 w-4 text-muted-foreground" />
          {label}
        </span>
        <ChevronDown
          aria-hidden
          className={cn(
            "h-4 w-4 text-muted-foreground transition-transform duration-200",
            open && "rotate-180",
          )}
        />
      </Button>
      {open && (
        <div className="animate-in fade-in slide-in-from-top-1 px-5 pb-4 duration-200">
          {children}
        </div>
      )}
    </div>
  );
}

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
  inner,
  onInnerClose,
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
  /** Something new: may be saved exactly as it was suggested. */
  fresh?: boolean;
  submitLabel: string;
  /** Fixed area under the title (tabs). */
  top?: ReactNode;
  /** View shown in place of the form (choosing people), keeping what was typed. */
  inner?: ReactNode;
  onInnerClose?: () => void;
  children: ReactNode;
  onSubmit: () => void;
  onClose: () => void;
  /** An inner dialog is open: gestures on the sheet must not close it. */
  blockClose?: boolean;
}) {
  const [discard, setDiscard] = useState(false);
  const inset = useKeyboardInset();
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
        <DrawerContent
          className="mx-auto h-[94dvh] max-h-[94dvh] max-w-xl overflow-hidden"
          style={keyboardStyle(inset)}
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
          <form
            noValidate
            className={inner ? "hidden" : "flex min-h-0 flex-1 flex-col"}
            onSubmit={(e: FormEvent) => {
              e.preventDefault();
              onSubmit();
            }}
          >
            {top}
            <div
              className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-5 pb-6 pt-1"
              data-vaul-no-drag
            >
              {children}
            </div>
            <SheetFooter>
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
