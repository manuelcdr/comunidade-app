import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Link2, Plus, Settings2 } from "lucide-react";
import { isWayOpen, usesTalks, waitingFor } from "@/domain/entry";
import type { EntryRequest } from "@/domain/types";
import { AdminMenu } from "@/components/AdminMenu";
import { SheetFooter } from "@/components/SheetFooter";
import { Tabs } from "@/components/Tabs";
import { Button } from "@/components/ui/button";
import { RequestList } from "@/features/entry/team/RequestList";
import { ShareLinksSheet } from "@/features/entry/team/ShareLinksSheet";
import { TalkList } from "@/features/entry/team/TalkList";
import { wayKinds } from "@/features/entry/ways";
import { PlaceFrame } from "@/features/places/PlaceFrame";
import { PlaceGate } from "@/features/places/PlaceGate";
import { usePlaces } from "@/features/places/use-places";
import { useApp, useRules, useTalkWords } from "@/store/hooks";
import { ui, useUi } from "@/store/ui-store";

/** Area of the team that receives people: talks and requests, whatever the way in. */
export function EntryPage() {
  return (
    <PlaceGate place="welcome">
      <Entry />
    </PlaceGate>
  );
}

function Entry() {
  const app = useApp();
  const ctx = useRules();
  const t = useTalkWords();
  const navigate = useNavigate();
  // Opening a request and coming back finds the same tab.
  const { entryTab: tab } = useUi();
  const [sharing, setSharing] = useState(false);
  const { name } = app.entrySetup;
  const hasTalks = usesTalks(app);
  const waiting = waitingFor(app);
  const openRequest = (r: EntryRequest) =>
    void navigate({ to: "/comunidade/acolhimento/pedidos/$pedido", params: { pedido: r.id } });
  const openTalk = (conversa: string) =>
    void navigate({
      to: "/comunidade/acolhimento/conversas/$conversa",
      params: { conversa },
    });
  // The bottom menu takes the place of the footer.
  const inMenu = usePlaces().menu.includes("welcome");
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
      place="welcome"
      title={name}
      action={
        <AdminMenu
          label={`Opções de ${name}`}
          items={[
            wayKinds.some((kind) => isWayOpen(app, kind)) && {
              label: "Links para divulgar",
              icon: Link2,
              onSelect: () => setSharing(true),
            },
            ctx.mine.has("manage_community") && {
              label: "Configurar",
              icon: Settings2,
              onSelect: () => void navigate({ to: "/comunidade/acolhimento/configurar" }),
            },
          ]}
        />
      }
      top={
        hasTalks && (
          <Tabs
            label={name}
            tabs={[
              ["talks", t.Many],
              ["people", waiting ? `Pessoas · ${waiting} esperando` : "Pessoas"],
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
        <RequestList onOpen={openRequest} />
      )}
      <ShareLinksSheet open={sharing} onClose={() => setSharing(false)} />
    </PlaceFrame>
  );
}
