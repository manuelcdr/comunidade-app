import { useState } from "react";
import { Eye } from "lucide-react";
import { toast } from "sonner";
import { expiredCount } from "@/domain/entry";
import { readWay, type SetupTab } from "@/domain/entry-form";
import { blankWay, currentWays } from "@/domain/entry-ways";
import { inEntryTeam } from "@/domain/permissions";
import { countText } from "@/domain/text";
import type { EntryWay, WayId } from "@/domain/types";
import { Confirm } from "@/components/Confirm";
import { Tabs } from "@/components/Tabs";
import { Button } from "@/components/ui/button";
import { ArrivalFields } from "@/features/entry/setup/ArrivalFields";
import { QuestionEditor } from "@/features/entry/setup/QuestionEditor";
import { QuestionsTab } from "@/features/entry/setup/QuestionsTab";
import { RemoveWay } from "@/features/entry/setup/RemoveWay";
import { RulesTab } from "@/features/entry/setup/RulesTab";
import { SetupPreview } from "@/features/entry/setup/SetupPreview";
import { TextsTab } from "@/features/entry/setup/TextsTab";
import { FormPage } from "@/features/shell/FormPage";
import { PageGate } from "@/features/shell/InnerPage";
import { useGoBack } from "@/features/shell/use-go-back";
import { useSaveAndOpen } from "@/features/shell/use-save-and-open";
import { setupActions } from "@/store/actions/entry";
import { useApp, useRules } from "@/store/hooks";

/** What every tab receives. */
export interface SetupTabProps {
  way: EntryWay;
  onChange: (patch: Partial<EntryWay>) => void;
}

const parent = "/comunidade/acolhimento/configurar";

/** Everything a community decides about one of the ways in, in one draft with one save. */
export function WaySetupPage({ id }: { /** Undefined creates one. */ id?: WayId | undefined }) {
  const ctx = useRules();
  const way = currentWays(useApp().entrySetup).find((w) => w.id === id);
  const allowed = Boolean(way || !id) && ctx.mine.has("manage_community") && inEntryTeam(ctx);
  return (
    <PageGate parent={parent} title={way?.name ?? "Nova forma de entrar"} allowed={allowed}>
      <Setup given={way} />
    </PageGate>
  );
}

function Setup({ given }: { given: EntryWay | undefined }) {
  const goBack = useGoBack(parent);
  const { entrySetup, requests, now } = useApp();
  // Removing it takes it from the list before the page closes.
  const [initial] = useState(() => {
    const way = given ?? blankWay();
    return { way, separate: Boolean(way.group) };
  });
  const [d, setD] = useState(initial.way);
  /** Whoever enters this way goes to a group, even while it is not chosen yet. */
  const [separate, setSeparate] = useState(initial.separate);
  const [tab, setTab] = useState<SetupTab>("rules");
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [preview, setPreview] = useState<number | null>(null);
  const [erasing, setErasing] = useState(0);
  const change = (patch: Partial<EntryWay>) => {
    setError("");
    setD((c) => ({ ...c, ...patch }));
  };
  const props: SetupTabProps = { way: d, onChange: change };
  const isNew = !initial.way.id;
  const others = currentWays(entrySetup).filter((way) => way.id !== d.id);

  /** The finished way, or null after showing what is missing and where. */
  const read = (creatingGroup = false): EntryWay | null => {
    const result = readWay({ ...d, group: separate ? d.group : undefined }, others);
    const problem =
      "error" in result
        ? result
        : separate && !d.group && !creatingGroup
          ? { error: "Escolha em qual grupo a pessoa entra.", where: "rules" as const }
          : null;
    if (problem) {
      setTab(problem.where);
      setError(problem.error);
    }
    return problem || "error" in result ? null : result.way;
  };
  const save = (sure: boolean) => {
    const way = read();
    if (!way) return;
    const lost = expiredCount(requests, way, now);
    if (lost && !sure) return setErasing(lost);
    setupActions.saveWay(way);
    toast(isNew ? "Forma de entrar criada" : "Configurações salvas");
    goBack({ saved: true });
  };
  const dirty = separate !== initial.separate || JSON.stringify(d) !== JSON.stringify(initial.way);

  // To the group and back: a new way is saved first, and then has its own address.
  const [saved] = useState({ id: initial.way.id });
  const shortcut = useSaveAndOpen(dirty, () => {
    const way = read(true);
    if (!way) return false;
    saved.id = setupActions.saveWay(way);
    return isNew
      ? {
          own: {
            to: "/comunidade/acolhimento/configurar/$entrada",
            params: { entrada: saved.id },
          },
        }
      : true;
  });

  const inner =
    preview !== null ? (
      <SetupPreview way={d} step={preview} onStep={setPreview} />
    ) : editing ? (
      <QuestionEditor
        steps={d.steps}
        id={editing}
        onChange={(steps) => change({ steps })}
        onClose={() => setEditing(null)}
      />
    ) : undefined;

  return (
    <>
      <FormPage
        parent={parent}
        title={isNew ? "Nova forma de entrar" : initial.way.name}
        dirty={dirty}
        fresh={isNew}
        submitLabel={isNew ? "Criar" : "Salvar"}
        error={error}
        inner={inner}
        onSubmit={() => save(false)}
        tab={tab}
        top={
          <Tabs
            label="Configurações"
            tabs={[
              ["rules", "Regras"],
              ["questions", "Perguntas"],
              ["texts", "Textos"],
            ]}
            value={tab}
            onChange={setTab}
          />
        }
      >
        {tab === "rules" && (
          <RulesTab {...props}>
            <ArrivalFields
              group={d.group}
              separate={separate}
              onChange={(next) => {
                setSeparate(next.separate);
                change({ group: next.group });
              }}
              onCreate={() =>
                shortcut.open(() => ({
                  to: "/comunidade/novo-grupo",
                  search: { chegada: saved.id },
                }))
              }
              onConfigure={(grupo) =>
                shortcut.open({
                  to: "/comunidade/grupos/$grupo/gerenciar",
                  params: { grupo },
                  search: { aba: "participacao" },
                })
              }
            />
          </RulesTab>
        )}
        {tab === "questions" && <QuestionsTab {...props} onEdit={setEditing} />}
        {tab === "texts" && <TextsTab {...props} />}
        {tab !== "rules" && (
          <Button
            type="button"
            variant="secondary"
            className="h-11 w-full rounded-xl font-bold"
            onClick={() => setPreview(tab === "texts" ? 0 : 1)}
          >
            <Eye aria-hidden className="h-4 w-4" />
            Ver como fica
          </Button>
        )}
        {/* The last one is turned off instead: there is always something to turn on again. */}
        {tab === "rules" && !isNew && others.length > 0 && <RemoveWay way={initial.way} />}
      </FormPage>
      {shortcut.question}
      <Confirm
        open={erasing > 0}
        title="Apagar respostas antigas?"
        body={`Com este prazo, as respostas e anotações de ${countText(erasing, "pedido", "pedidos")} são apagadas agora. Não dá para desfazer.`}
        action="Apagar e salvar"
        danger
        onCancel={() => setErasing(0)}
        onConfirm={() => save(true)}
      />
    </>
  );
}
