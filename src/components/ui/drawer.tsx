import * as React from "react";
import { Drawer as DrawerPrimitive } from "vaul";
import { X } from "lucide-react";
import { useCloseOnBack } from "@/components/use-close-on-back";
import { cn } from "@/lib/utils";

/** Open without sliding up. */
const Settled = React.createContext(false);

const Drawer = ({
  shouldScaleBackground = true,
  standing = false,
  addressed = false,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Root> & {
  /**
   * Always there, open or not. Found open already when it appears, it is a page that shrank back
   * into it: it does not slide up again.
   */
  standing?: boolean;
  /** Has its own address: going back already closes it. */
  addressed?: boolean;
}) => {
  // The library has `defaultOpen` for this, but then slides the sheet up at the first touch, and
  // takes the movement for a finger that drags it down.
  const [settled, setSettled] = React.useState(standing && Boolean(props.open));
  if (settled && !props.open) setSettled(false);
  useCloseOnBack(!addressed && (props.open ?? false), () => props.onOpenChange?.(false));
  return (
    // The keyboard is taken care of by lib/typing.ts, the same way for every sheet.
    <Settled.Provider value={settled}>
      <DrawerPrimitive.Root
        shouldScaleBackground={shouldScaleBackground}
        repositionInputs={false}
        // On iPhone the library would hold the page still and scroll it again after a page took its place.
        noBodyStyles={standing}
        {...props}
      />
    </Settled.Provider>
  );
};
Drawer.displayName = "Drawer";

const DrawerTrigger = DrawerPrimitive.Trigger;

const DrawerPortal = DrawerPrimitive.Portal;

const DrawerClose = DrawerPrimitive.Close;

const DrawerOverlay = React.forwardRef<
  React.ElementRef<typeof DrawerPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof DrawerPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <DrawerPrimitive.Overlay
    ref={ref}
    data-settled={React.useContext(Settled) || undefined}
    className={cn("fixed inset-0 z-50 bg-black/80", className)}
    {...props}
  />
));
DrawerOverlay.displayName = DrawerPrimitive.Overlay.displayName;

const DrawerContent = React.forwardRef<
  React.ElementRef<typeof DrawerPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DrawerPrimitive.Content> & {
    /** Beside the X: a gear. */
    action?: React.ReactNode;
    /** A step took the whole sheet, with its own way back: no X. */
    steps?: boolean;
  }
>(({ className, children, action, steps, ...props }, ref) => (
  <DrawerPortal>
    <DrawerOverlay />
    <DrawerPrimitive.Content
      ref={ref}
      data-settled={React.useContext(Settled) || undefined}
      className={cn(
        "fixed inset-x-0 bottom-0 z-50 mt-24 flex h-auto flex-col rounded-t-3xl border bg-background",
        "typing-fits:h-dvh typing-fits:max-h-dvh",
        "keyboard-over:bottom-auto keyboard-over:top-[var(--visible-top)] keyboard-over:mt-0 keyboard-over:h-[var(--visible-height)] keyboard-over:max-h-none",
        className,
      )}
      {...props}
    >
      <div
        aria-hidden
        className="mx-auto mb-1 mt-3 h-1.5 w-12 shrink-0 rounded-full bg-foreground/25 typing:hidden"
      />
      {!steps && (
        <div className="absolute right-2 top-2 z-10 flex items-center typing:hidden">
          {action}
          <DrawerPrimitive.Close
            aria-label="Fechar"
            className="group grid h-11 w-11 place-items-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="grid h-8 w-8 place-items-center rounded-full bg-secondary text-secondary-foreground group-hover:bg-secondary/70">
              <X aria-hidden className="h-4 w-4" />
            </span>
          </DrawerPrimitive.Close>
        </div>
      )}
      {children}
    </DrawerPrimitive.Content>
  </DrawerPortal>
));
DrawerContent.displayName = "DrawerContent";

const DrawerHeader = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("grid gap-1.5 p-4 text-center sm:text-left", className)} {...props} />
);
DrawerHeader.displayName = "DrawerHeader";

const DrawerFooter = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("mt-auto flex flex-col gap-2 p-4", className)} {...props} />
);
DrawerFooter.displayName = "DrawerFooter";

const DrawerTitle = React.forwardRef<
  React.ElementRef<typeof DrawerPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DrawerPrimitive.Title>
>(({ className, ...props }, ref) => (
  <DrawerPrimitive.Title
    ref={ref}
    className={cn("text-lg font-semibold leading-none tracking-tight", className)}
    {...props}
  />
));
DrawerTitle.displayName = DrawerPrimitive.Title.displayName;

const DrawerDescription = React.forwardRef<
  React.ElementRef<typeof DrawerPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof DrawerPrimitive.Description>
>(({ className, ...props }, ref) => (
  <DrawerPrimitive.Description
    ref={ref}
    className={cn("text-sm text-muted-foreground", className)}
    {...props}
  />
));
DrawerDescription.displayName = DrawerPrimitive.Description.displayName;

export {
  Drawer,
  DrawerPortal,
  DrawerOverlay,
  DrawerTrigger,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerFooter,
  DrawerTitle,
  DrawerDescription,
};
