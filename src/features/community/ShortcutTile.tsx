import { Link, type LinkProps } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

const look =
  "h-auto min-w-0 flex-col items-start gap-2 whitespace-normal rounded-2xl border border-border/80 bg-card px-4 py-3 text-left shadow-sm hover:bg-card hover:ring-1 hover:ring-border focus-visible:ring-2";

/** Half-width shortcut to a resource of the community: a page (`link`) or a short sheet (`onOpen`). */
export function ShortcutTile({
  icon: Icon,
  title,
  detail,
  link,
  onOpen,
}: {
  icon: LucideIcon;
  title: string;
  detail: string;
  link?: Pick<LinkProps, "to" | "params" | "state">;
  onOpen?: () => void;
}) {
  const content = (
    <>
      <Icon aria-hidden className="!size-6 text-primary" />
      <span className="w-full min-w-0">
        <span className="block text-base font-extrabold leading-tight">{title}</span>
        <span className="mt-0.5 block truncate text-sm font-semibold text-muted-foreground">
          {detail}
        </span>
      </span>
    </>
  );
  return link ? (
    <Button asChild variant="ghost" className={look}>
      <Link {...link}>{content}</Link>
    </Button>
  ) : (
    <Button type="button" variant="ghost" aria-haspopup="dialog" onClick={onOpen} className={look}>
      {content}
    </Button>
  );
}
