import { useNavigate } from "@tanstack/react-router";
import { ExternalLink, Link2, Plus, Settings2 } from "lucide-react";
import { toast } from "sonner";
import type { EntryKind, EntryRequest } from "@/domain/types";
import { AdminMenu } from "@/components/AdminMenu";
import { SheetFooter } from "@/components/SheetFooter";
import { Tabs } from "@/components/Tabs";
import { Button } from "@/components/ui/button";
import { entryPaths } from "@/features/entry/entry-paths";
import { RequestList } from "@/features/entry/team/RequestList";
import { TalkList } from "@/features/entry/team/TalkList";
import { PlaceFrame } from "@/features/places/PlaceFrame";
import { PlaceGate } from "@/features/places/PlaceGate";
import { usePlaces } from "@/features/places/use-places";
import { PageGate } from "@/features/shell/InnerPage";
import { publicUrl } from "@/lib/public-url";
import { useApp, useRules, useTalkWords } from "@/store/hooks";
import { ui, useUi } from "@/store/ui-store";

const paths: Record<EntryKind, string> = {
  welcome: "quero-conhecer",
  registration: "ja-participo",
};

/** Area of the team of one of the ways in: talks, requests and settings. */
export function EntryPage({ kind }: { kind: EntryKind | undefined }) {
  if (!kind) return <PageGate parent="/comunidade" title="Entrada" allowed={false} />;
  return (
    <PlaceGate place={kind}>
      <Entry kind={kind} />
    </PlaceGate>
  );
}

function Entry({ kind }: { kind: EntryKind }) {
  const { entrySetup } = useApp();
  const ctx = useRules();
  const t = useTalkWords();
  const navigate = useNavigate();
  // Opening a request and coming back finds the same tab.
  const { entryTab: tab } = useUi();
  const config = entrySetup[kind];
  const entrada = entryPaths[kind];
  const hasTalks = kind === "welcome" && entrySetup.welcome.talk;
  const url = publicUrl(paths[kind]);
  const openRequest = (r: EntryRequest) =>
    void navigate({
      to: "/comunidade/$entrada/pedidos/$pedido",
      params: { entrada, pedido: r.id },
    });
  const openTalk = (conversa: string) =>
    void navigate({
      to: "/comunidade/acolhida/conversas/$conversa",
      params: { conversa },
    });
  // The bottom menu takes the place of the footer.
  const inMenu = usePlaces().menu.includes(kind);
  const create = (
    <Button
      type="button"
      variant={inMenu ? "secondary" : "default"}
      className="h-11 w-full rounded-xl font-bold"
      onClick={() => openTalk("nova")}
    >
      <Plus aria-hidden className="h-4 w-4" />
      {t.O === "A" ? "Nova" : "Novo"} {t.one}
    </Button>
  );
  return (
    <PlaceFrame
      place={kind}
      title={config.name}
      action={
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
              onSelect: () =>
                void navigate({
                  to: "/comunidade/$entrada/configurar",
                  params: { entrada },
                }),
            },
          ]}
        />
      }
      top={
        hasTalks && (
          <Tabs
            label={config.name}
            tabs={[
              ["talks", t.Many],
              ["people", "Pessoas"],
            ]}
            value={tab}
            onChange={(entryTab) => {
              ui.set({ entryTab });
              window.scrollTo(0, 0);
            }}
          />
        )
      }
    >
      {hasTalks && tab === "talks" ? (
        <>
          {inMenu && <div className="px-5 pt-1">{create}</div>}
          <TalkList onOpenRequest={openRequest} onEdit={(talk) => openTalk(talk.id)} />
          {!inMenu && <SheetFooter>{create}</SheetFooter>}
        </>
      ) : (
        <RequestList kind={kind} onOpen={openRequest} />
      )}
    </PlaceFrame>
  );
}
