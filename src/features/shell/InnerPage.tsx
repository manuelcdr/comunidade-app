import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { LoadingCards } from "@/components/LoadingCards";
import { Button } from "@/components/ui/button";
import { useGoBack } from "@/features/shell/use-go-back";
import { useApp } from "@/store/hooks";

interface InnerPageProps {
  /** Page above this one, for whoever arrived directly by the address. */
  parent: string;
  /** Without it the top only says where the arrow leads (`from`): the content has its own title. */
  title?: string;
  /** Small text over the title, or beside the arrow when there is no title. */
  eyebrow?: string;
  /** Right side of the top: a gear. */
  action?: ReactNode;
  /** Stays in view under the title (tabs, a search). */
  top?: ReactNode;
  /** Returns to an earlier view of the same page, instead of leaving it. */
  back?: { label: string; onBack: () => void } | undefined;
  /** The choice of people took the whole page and brings its own top. */
  replaced?: boolean;
  children: ReactNode;
}

/**
 * Page opened from a main one: an arrow to go back instead of the bottom menu. It scrolls as any
 * page; the top and the actions (`SheetFooter`) stay in view.
 */
export function InnerPage({
  parent,
  title,
  eyebrow,
  action,
  top,
  back,
  replaced = false,
  children,
}: InnerPageProps) {
  const goBack = useGoBack(parent);
  // The list of people starts at its beginning, and the page returns to where it was. The place is
  // noted while scrolling: when the list appears, the shorter page has already moved it.
  const place = useRef(0);
  useEffect(() => {
    if (replaced) return;
    const note = () => {
      place.current = window.scrollY;
    };
    note();
    window.addEventListener("scroll", note, { passive: true });
    return () => window.removeEventListener("scroll", note);
  }, [replaced]);
  useLayoutEffect(() => {
    if (!replaced) return;
    const before = place.current;
    window.scrollTo(0, 0);
    return () => window.scrollTo(0, before);
  }, [replaced]);
  return (
    <div data-page className="flex min-h-dvh flex-col">
      {!replaced && (
        <header className="sticky top-0 z-20 border-b border-border/70 bg-background/95 backdrop-blur typing:static">
          <div className="mx-auto flex min-h-16 max-w-xl items-center gap-1 px-2 py-2">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={back?.label ?? "Voltar"}
              className="h-11 w-11 shrink-0 rounded-full"
              onClick={() => (back ? back.onBack() : goBack())}
            >
              <ArrowLeft aria-hidden className="h-5 w-5" />
            </Button>
            <div className="min-w-0 flex-1">
              {eyebrow && (
                <p
                  className={
                    title
                      ? "truncate text-xs font-bold uppercase tracking-wide text-muted-foreground"
                      : "truncate text-sm font-bold text-muted-foreground"
                  }
                >
                  {eyebrow}
                </p>
              )}
              {title && (
                <h1 className="truncate font-display text-xl font-semibold leading-tight">
                  {title}
                </h1>
              )}
            </div>
            {action}
          </div>
          {top && <div className="mx-auto max-w-xl">{top}</div>}
        </header>
      )}
      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col">{children}</main>
    </div>
  );
}

/**
 * Opens the page only when the data is there and the person may see it. Whoever loses it while it
 * is open (leaving a private group, archiving the group) goes back by itself, without a refusal.
 */
export function PageGate({
  parent,
  title,
  allowed,
  children,
}: {
  parent: string;
  title: string;
  allowed: boolean;
  children?: ReactNode;
}) {
  const { ready } = useApp();
  const [opened, setOpened] = useState(false);
  const goBack = useGoBack(parent);
  const lost = opened && !allowed;
  useEffect(() => {
    if (lost) goBack({ saved: true });
  }, [lost, goBack]);
  if (ready && allowed && !opened) setOpened(true);
  if (opened) return children;
  return (
    <InnerPage parent={parent} title={title}>
      {ready ? (
        <div className="px-6 py-16 text-center">
          <p className="font-display text-xl font-semibold">Esta página não está disponível</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Ela não existe mais ou é só para quem tem acesso.
          </p>
        </div>
      ) : (
        <LoadingCards label="Carregando" count={2} className="space-y-4 p-4" cardClassName="h-40" />
      )}
    </InnerPage>
  );
}
