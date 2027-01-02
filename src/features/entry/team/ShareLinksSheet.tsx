import { Copy, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { openWays } from "@/domain/entry-ways";
import { talkWords } from "@/domain/terms";
import { ContentSheet } from "@/components/ContentSheet";
import { Button } from "@/components/ui/button";
import { publicUrl } from "@/lib/public-url";
import { useApp } from "@/store/hooks";

const icon = "h-11 w-11 shrink-0 rounded-full text-primary hover:text-primary";

/** The public pages in use, to send to people: one for each way in and, with several, one that shows them all. */
export function ShareLinksSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const app = useApp();
  const pages = openWays(app).map((way) => ({
    page: `entrar/${way.id}`,
    title: way.name,
    help: way.talk ? `Com ${talkWords(way.talkTerm).one} antes` : "Sem conversa",
  }));
  if (pages.length > 1)
    pages.push({
      page: "entrar",
      title: "Link geral",
      help: "A pessoa escolhe a forma de entrar.",
    });
  const copy = (url: string) =>
    void navigator.clipboard
      .writeText(url)
      .then(() => toast("Link copiado"))
      .catch(() => toast(url));
  return (
    <ContentSheet
      open={open}
      title="Links para divulgar"
      description="Páginas públicas de quem quer entrar"
      hideDescription
      onClose={onClose}
    >
      <ul className="mt-3 rounded-2xl border border-border bg-card">
        {pages.map(({ page, title, help }) => (
          <li
            key={page}
            className="flex min-h-16 items-center gap-1 border-t border-border/70 py-2 pl-4 pr-2 first:border-0"
          >
            <span className="min-w-0 flex-1">
              <span className="block text-base font-bold leading-tight">{title}</span>
              <span className="block text-sm text-muted-foreground">{help}</span>
            </span>
            <Button asChild variant="ghost" size="icon" className={icon}>
              <a
                href={open ? publicUrl(page) : undefined}
                target="_blank"
                rel="noreferrer"
                aria-label={`Abrir a página: ${title}`}
              >
                <ExternalLink aria-hidden className="h-5 w-5" />
              </a>
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Copiar o link: ${title}`}
              className={icon}
              onClick={() => copy(publicUrl(page))}
            >
              <Copy aria-hidden className="h-5 w-5" />
            </Button>
          </li>
        ))}
      </ul>
    </ContentSheet>
  );
}
