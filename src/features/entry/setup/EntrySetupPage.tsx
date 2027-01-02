import { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { currentWays, groupOfWay } from "@/domain/entry-ways";
import { inEntryTeam } from "@/domain/permissions";
import { talkWords } from "@/domain/terms";
import type { EntryWay, WayId } from "@/domain/types";
import { fieldInput, fieldLabel } from "@/components/field-styles";
import { GearButton } from "@/components/GearButton";
import { SwitchRow } from "@/components/SwitchRow";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { usePlaces } from "@/features/places/use-places";
import { FormPage } from "@/features/shell/FormPage";
import { PageGate } from "@/features/shell/InnerPage";
import { useGoBack } from "@/features/shell/use-go-back";
import { useSaveAndOpen } from "@/features/shell/use-save-and-open";
import { placePath } from "@/lib/page-path";
import { setupActions } from "@/store/actions/entry";
import { useApp, useRules } from "@/store/hooks";

/** The ways in of this community: which are open, and the door to create and set up each one. */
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
  const { entrySetup, groups } = useApp();
  const [initial] = useState(entrySetup);
  const [d, setD] = useState(initial);
  const [error, setError] = useState("");
  const change = (values: Partial<typeof d>) => {
    setError("");
    setD((c) => ({ ...c, ...values }));
  };
  const turn = (id: WayId, on: boolean) =>
    change({ ways: d.ways.map((way) => (way.id === id ? { ...way, on } : way)) });

  const dirty = JSON.stringify(d) !== JSON.stringify(initial);
  const save = () => {
    const name = d.name.trim();
    if (!name) setError("Escreva o nome deste recurso no app.");
    else setupActions.save({ ...d, name });
    return Boolean(name);
  };
  const shortcut = useSaveAndOpen(dirty, save);
  const open = (entrada: string) =>
    shortcut.open({ to: "/comunidade/acolhimento/configurar/$entrada", params: { entrada } });
  const summary = (way: EntryWay) =>
    [
      way.talk ? `Com ${talkWords(way.talkTerm).one} antes` : "Sem conversa",
      groupOfWay(groups, way)?.name,
    ]
      .filter(Boolean)
      .join(" · ");

  return (
    <FormPage
      parent={parent}
      title={`Configurar ${initial.name}`}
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
          Cada uma tem o seu link e as suas perguntas.
        </p>
        {currentWays(d).map((way) => (
          <SwitchRow
            key={way.id}
            title={way.name}
            help={summary(way)}
            checked={way.on}
            // Also while it is off, to prepare it before anyone sees it.
            action={<GearButton label={`Configurar ${way.name}`} onClick={() => open(way.id)} />}
            onChange={(on) => turn(way.id, on)}
          />
        ))}
        <Button
          type="button"
          variant="ghost"
          className="h-12 w-full rounded-xl border border-dashed border-foreground/25 font-bold"
          onClick={() => open("nova")}
        >
          <Plus aria-hidden className="h-4 w-4" />
          Nova forma de entrar
        </Button>
      </section>
      <label className={fieldLabel}>
        Nome deste recurso no app *
        <Input
          value={d.name}
          maxLength={24}
          onChange={(e) => change({ name: e.target.value })}
          className={fieldInput}
        />
      </label>
      {shortcut.question}
    </FormPage>
  );
}
