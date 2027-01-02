import { useState } from "react";
import { toast } from "sonner";
import { inEntryTeam } from "@/domain/permissions";
import { newcomerTerms, newcomerWords, readTerm } from "@/domain/terms";
import type { EntryKind } from "@/domain/types";
import { fieldInput, fieldLabel } from "@/components/field-styles";
import { GearButton } from "@/components/GearButton";
import { SwitchRow } from "@/components/SwitchRow";
import { TermField } from "@/components/TermField";
import { Input } from "@/components/ui/input";
import { GraduationField } from "@/features/entry/setup/GraduationField";
import { wayKinds, ways } from "@/features/entry/ways";
import { usePlaces } from "@/features/places/use-places";
import { FormPage } from "@/features/shell/FormPage";
import { PageGate } from "@/features/shell/InnerPage";
import { useGoBack } from "@/features/shell/use-go-back";
import { useSaveAndOpen } from "@/features/shell/use-save-and-open";
import { placePath } from "@/lib/page-path";
import { communityActions } from "@/store/actions/community";
import { setupActions } from "@/store/actions/entry";
import { useApp, useRules } from "@/store/hooks";

/** Which ways in are open and how whoever is arriving is treated, whatever the way they came. */
export function EntrySetupPage() {
  const ctx = useRules();
  const parent = placePath("welcome", usePlaces().menu.includes("welcome"));
  return (
    <PageGate
      parent={parent}
      title="Configurar"
      allowed={ctx.mine.has("manage_community") && inEntryTeam(ctx)}
    >
      <EntrySetupForm parent={parent} />
    </PageGate>
  );
}

function EntrySetupForm({ parent }: { parent: string }) {
  const goBack = useGoBack(parent);
  const { entrySetup, settings } = useApp();
  const [initial] = useState(() => ({
    setup: entrySetup,
    separate: settings.modules.newcomers,
    term: settings.newcomerTerm,
  }));
  const [d, setD] = useState(initial);
  const [error, setError] = useState("");
  const patch = (values: Partial<typeof d>) => {
    setError("");
    setD((c) => ({ ...c, ...values }));
  };
  const setSetup = (values: Partial<typeof entrySetup>) =>
    patch({ setup: { ...d.setup, ...values } });
  const turn = (kind: EntryKind, on: boolean) => setSetup({ [kind]: { ...d.setup[kind], on } });

  const dirty = JSON.stringify(d) !== JSON.stringify(initial);
  const save = () => {
    const name = d.setup.name.trim();
    const newcomerTerm = readTerm(d.term, newcomerTerms);
    if (!name || !newcomerTerm) {
      setError(
        name ? "Escreva o nome que escolheu em “Outro”." : "Escreva o nome deste recurso no app.",
      );
      return false;
    }
    setupActions.save({ ...d.setup, name });
    communityActions.saveSettings({
      newcomerTerm,
      modules: { ...settings.modules, newcomers: d.separate },
    });
    return true;
  };
  const shortcut = useSaveAndOpen(dirty, save);

  return (
    <FormPage
      parent={parent}
      title={`Configurar ${initial.setup.name}`}
      dirty={dirty}
      submitLabel="Salvar"
      error={error}
      onSubmit={() => {
        if (!save()) return;
        toast("Configurações salvas");
        goBack({ saved: true });
      }}
    >
      <section className="space-y-2">
        <h2 className="font-display text-lg font-semibold">Formas de entrar</h2>
        <p className="pb-1 text-sm text-muted-foreground">
          Cada uma tem a sua página, as suas perguntas e as suas regras.
        </p>
        {wayKinds.map((kind) => {
          const { title, help, path } = ways[kind];
          return (
            <SwitchRow
              key={kind}
              title={title}
              help={help}
              checked={d.setup[kind].on}
              // Also while it is off, to prepare it before anyone sees it.
              action={
                <GearButton
                  label={`Configurar ${title}`}
                  onClick={() =>
                    shortcut.open({
                      to: "/comunidade/acolhimento/configurar/$entrada",
                      params: { entrada: path },
                    })
                  }
                />
              }
              onChange={(on) => turn(kind, on)}
            />
          );
        })}
      </section>
      <section className="space-y-4">
        <div className="space-y-2">
          <h2 className="font-display text-lg font-semibold">Quem está chegando</h2>
          <SwitchRow
            title="Diferenciar quem está chegando"
            help={
              d.separate
                ? "A equipe acompanha, e só ela vê os nomes nas listas."
                : "Quem entra já é como todos, com o nome nas listas."
            }
            checked={d.separate}
            onChange={(separate) => patch({ separate })}
          />
        </div>
        {d.separate && (
          <>
            <TermField
              id="newcomer-term"
              label="Como vocês chamam quem está chegando"
              ready={newcomerTerms}
              value={d.term}
              onChange={(term) => patch({ term })}
            />
            {settings.modules.events && (
              <GraduationField
                newcomer={newcomerWords(d.term).one}
                value={d.setup.graduateAfter}
                onChange={(graduateAfter) => setSetup({ graduateAfter })}
              />
            )}
          </>
        )}
      </section>
      <label className={fieldLabel}>
        Nome deste recurso no app *
        <Input
          value={d.setup.name}
          maxLength={24}
          onChange={(e) => setSetup({ name: e.target.value })}
          className={fieldInput}
        />
      </label>
      {shortcut.question}
    </FormPage>
  );
}
