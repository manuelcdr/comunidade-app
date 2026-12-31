import { useState } from "react";
import { ArrowLeft, Eye } from "lucide-react";
import { toast } from "sonner";
import { expiredCount } from "@/domain/entry";
import { readConfig, type SetupTab } from "@/domain/entry-form";
import { newcomerTerms, readTerm, talkTerms } from "@/domain/terms";
import { countText } from "@/domain/text";
import type { EntryConfig, EntryKind, WelcomeConfig } from "@/domain/types";
import { Confirm } from "@/components/Confirm";
import { FormSheet } from "@/components/FormSheet";
import { Tabs } from "@/components/Tabs";
import { Button } from "@/components/ui/button";
import { EntryFlow } from "@/features/entry/public/EntryFlow";
import { QuestionEditor } from "@/features/entry/setup/QuestionEditor";
import { QuestionsTab } from "@/features/entry/setup/QuestionsTab";
import { RulesTab } from "@/features/entry/setup/RulesTab";
import { TextsTab } from "@/features/entry/setup/TextsTab";
import { setupActions } from "@/store/actions/entry";
import { useApp } from "@/store/hooks";

/** What every tab receives. `welcome` is the same draft, when it is of "Acolhida". */
export interface SetupTabProps {
  config: EntryConfig;
  welcome: WelcomeConfig | null;
  onChange: (patch: Partial<WelcomeConfig>) => void;
}

/** Everything a community decides about one of the ways in, in one draft with one save. */
export function EntrySetupSheet({ kind, onClose }: { kind: EntryKind; onClose: () => void }) {
  const { entrySetup, settings, requests, now } = useApp();
  const [initial] = useState(() => ({
    config: entrySetup[kind] as EntryConfig,
    term: settings.newcomerTerm,
  }));
  const [d, setD] = useState(initial);
  const [tab, setTab] = useState<SetupTab>("rules");
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [preview, setPreview] = useState<number | null>(null);
  const [picking, setPicking] = useState(false);
  const [erasing, setErasing] = useState(0);
  const change = (patch: Partial<WelcomeConfig>) => {
    setError("");
    setD((c) => ({ ...c, config: { ...c.config, ...patch } }));
  };
  const props: SetupTabProps = {
    config: d.config,
    welcome: kind === "welcome" ? (d.config as WelcomeConfig) : null,
    onChange: change,
  };

  const save = (sure: boolean) => {
    const term = readTerm(d.term, newcomerTerms);
    const talkTerm = props.welcome?.talk ? readTerm(props.welcome.talkTerm, talkTerms) : "conversa";
    if (!term || !talkTerm) {
      setTab("rules");
      return setError("Escreva o nome que escolheu em “Outro”.");
    }
    const result = readConfig({
      ...d.config,
      // Without the talk, a name left in the middle does not matter.
      ...(props.welcome?.talk && { talkTerm }),
    });
    if ("error" in result) {
      setTab(result.where);
      return setError(result.error);
    }
    const lost = expiredCount(requests, kind, result.config, now);
    if (lost && !sure) return setErasing(lost);
    setupActions.save({ [kind]: result.config }, term);
    toast("Configurações salvas");
    onClose();
  };

  const inner =
    preview !== null ? (
      <>
        <div className="flex shrink-0 items-center gap-2 border-b border-border px-3 pb-2">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-11 w-11 shrink-0"
            aria-label="Voltar à configuração"
            onClick={() => setPreview(null)}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <p className="font-display text-xl font-semibold leading-tight">Como vai ficar</p>
            <p className="text-sm text-muted-foreground">Passeie à vontade: nada é enviado.</p>
          </div>
        </div>
        <div className="flex min-h-0 flex-1 flex-col" data-vaul-no-drag>
          <EntryFlow kind={kind} config={d.config} step={preview} onStep={setPreview} preview />
        </div>
      </>
    ) : editing ? (
      <QuestionEditor
        steps={d.config.steps}
        id={editing}
        onChange={(steps) => change({ steps })}
        onClose={() => setEditing(null)}
      />
    ) : undefined;

  return (
    <>
      <FormSheet
        title={`Configurar ${initial.config.name}`}
        dirty={JSON.stringify(d) !== JSON.stringify(initial)}
        submitLabel="Salvar"
        error={error}
        blockClose={erasing > 0 || picking}
        inner={inner}
        onInnerClose={() => {
          setPreview(null);
          setEditing(null);
        }}
        onClose={onClose}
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
          <RulesTab {...props} term={d.term} onTerm={(term) => setD((c) => ({ ...c, term }))} />
        )}
        {tab === "questions" && (
          <QuestionsTab {...props} onEdit={setEditing} onDialog={setPicking} />
        )}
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
      </FormSheet>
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
