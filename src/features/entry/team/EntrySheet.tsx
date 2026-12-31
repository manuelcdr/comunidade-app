import { useState } from "react";
import { ExternalLink, Link2, Plus, Settings2 } from "lucide-react";
import { toast } from "sonner";
import { inEntryTeam } from "@/domain/permissions";
import type { EntryKind, EntryRequest, Talk } from "@/domain/types";
import { AdminMenu } from "@/components/AdminMenu";
import { SheetFooter } from "@/components/SheetFooter";
import { Tabs } from "@/components/Tabs";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from "@/components/ui/drawer";
import { EntrySetupSheet } from "@/features/entry/setup/EntrySetupSheet";
import { RequestList } from "@/features/entry/team/RequestList";
import { RequestSheet } from "@/features/entry/team/RequestSheet";
import { TalkFormSheet } from "@/features/entry/team/TalkFormSheet";
import { TalkList } from "@/features/entry/team/TalkList";
import { publicUrl } from "@/lib/public-url";
import { useApp, useRules, useTalkWords } from "@/store/hooks";

const paths: Record<EntryKind, string> = {
  welcome: "quero-conhecer",
  registration: "ja-participo",
};

type Open =
  { view: "request"; id: string } | { view: "talk"; talk?: Talk } | { view: "setup" } | null;

/** Area of the team of one of the ways in: talks, requests and settings. */
export function EntrySheet({ kind, onClose }: { kind: EntryKind; onClose: () => void }) {
  const { entrySetup } = useApp();
  const ctx = useRules();
  const t = useTalkWords();
  const [tab, setTab] = useState<"talks" | "people">("talks");
  const [open, setOpen] = useState<Open>(null);
  const team = inEntryTeam(ctx, kind);
  const config = entrySetup[kind];
  const hasTalks = kind === "welcome" && entrySetup.welcome.talk;
  const url = publicUrl(paths[kind]);
  const openRequest = (r: EntryRequest) => setOpen({ view: "request", id: r.id });
  const close = () => setOpen(null);
  if (!team) return null;
  return (
    <>
      <Drawer open onOpenChange={(next) => !next && !open && onClose()} autoFocus={false}>
        <DrawerContent className="mx-auto h-[94dvh] max-h-[94dvh] max-w-xl">
          <div className="flex shrink-0 items-start justify-between gap-2 px-5 pb-3 pt-3">
            <div className="min-w-0">
              <DrawerTitle className="font-display text-2xl font-semibold leading-tight">
                {config.name}
              </DrawerTitle>
              <DrawerDescription className="mt-1">
                {kind === "welcome"
                  ? "Quem está chegando pela primeira vez"
                  : "Quem já participa e quer entrar no app"}
              </DrawerDescription>
            </div>
            <AdminMenu
              label={`Opções de ${config.name}`}
              items={[
                {
                  label: "Copiar link para divulgar",
                  icon: Link2,
                  onSelect: () =>
                    void navigator.clipboard
                      .writeText(url)
                      .then(() => toast("Link copiado"))
                      .catch(() => toast(url)),
                },
                {
                  label: "Abrir a página pública",
                  icon: ExternalLink,
                  onSelect: () => window.open(url, "_blank", "noopener"),
                },
                ctx.mine.has("manage_community") && {
                  label: "Configurar",
                  icon: Settings2,
                  onSelect: () => setOpen({ view: "setup" }),
                },
              ]}
            />
          </div>
          {hasTalks && (
            <Tabs
              label={config.name}
              tabs={[
                ["talks", t.Many],
                ["people", "Pessoas"],
              ]}
              value={tab}
              onChange={setTab}
            />
          )}
          {hasTalks && tab === "talks" ? (
            <>
              <TalkList
                onOpenRequest={openRequest}
                onEdit={(talk) => setOpen({ view: "talk", talk })}
              />
              <SheetFooter>
                <Button
                  type="button"
                  className="h-11 w-full rounded-xl font-bold"
                  onClick={() => setOpen({ view: "talk" })}
                >
                  <Plus aria-hidden className="h-4 w-4" />
                  {t.O === "A" ? "Nova" : "Novo"} {t.one}
                </Button>
              </SheetFooter>
            </>
          ) : (
            <RequestList kind={kind} onOpen={openRequest} />
          )}
        </DrawerContent>
      </Drawer>
      {open?.view === "request" && <RequestSheet key={open.id} id={open.id} onClose={close} />}
      {open?.view === "talk" && <TalkFormSheet talk={open.talk} onClose={close} />}
      {open?.view === "setup" && <EntrySetupSheet kind={kind} onClose={close} />}
    </>
  );
}
