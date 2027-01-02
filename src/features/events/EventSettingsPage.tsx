import { useState } from "react";
import { toast } from "sonner";
import { readTerm, terms, wordsFor } from "@/domain/terms";
import { COMMUNITY } from "@/domain/types";
import { SwitchRow } from "@/components/SwitchRow";
import { TermField } from "@/components/TermField";
import { ControlsFields } from "@/features/events/ControlsFields";
import { usePlaces } from "@/features/places/use-places";
import { FormPage } from "@/features/shell/FormPage";
import { PageGate } from "@/features/shell/InnerPage";
import { useGoBack } from "@/features/shell/use-go-back";
import { placePath } from "@/lib/page-path";
import { communityActions } from "@/store/actions/community";
import { useApp, useRules, useWords } from "@/store/hooks";

/** How the whole community uses the agenda. Each group and each event may still have its own way. */
export function EventSettingsPage() {
  const parent = placePath("events", usePlaces().menu.includes("events"));
  const { settings } = useApp();
  const allowed = useRules().mine.has("manage_community") && settings.modules.events;
  return (
    <PageGate parent={parent} title={`Configurar ${useWords().many}`} allowed={allowed}>
      <EventSettings parent={parent} />
    </PageGate>
  );
}

function EventSettings({ parent }: { parent: string }) {
  const goBack = useGoBack(parent);
  const saved = useWords();
  const { settings, groups } = useApp();
  const [initial] = useState(() => ({
    term: settings.term,
    modules: settings.modules,
    controls: groups[COMMUNITY]!.controls,
  }));
  const [d, setD] = useState(initial);
  const [error, setError] = useState("");
  const patch = (values: Partial<typeof d>) => {
    setError("");
    setD((c) => ({ ...c, ...values }));
  };
  const w = wordsFor(d.term);
  return (
    <FormPage
      parent={parent}
      title={`Configurar ${saved.many}`}
      dirty={JSON.stringify(d) !== JSON.stringify(initial)}
      submitLabel="Salvar"
      error={error}
      onSubmit={() => {
        const term = readTerm(d.term, terms);
        if (!term) return setError("Escreva o nome que escolheu em “Outro”.");
        communityActions.saveSettings({ term, modules: d.modules }, { controls: d.controls });
        toast("Configurações salvas");
        goBack({ saved: true });
      }}
    >
      <TermField
        id="event-term"
        label="Como vocês chamam a agenda"
        ready={terms}
        show="many"
        gender
        value={d.term}
        onChange={(term) => patch({ term })}
      >
        Muda em todo o app: “Próxim{w.o}s {w.many}”, “Criar {w.one}”.
      </TermField>
      <section className="space-y-2">
        <h2 className="font-display text-lg font-semibold">O que vocês usam</h2>
        <SwitchRow
          title="Convidados"
          help="Quem confirma pode levar alguém de fora."
          checked={d.modules.guests}
          onChange={(guests) => patch({ modules: { ...d.modules, guests } })}
        />
        <SwitchRow
          title="Controle de pagamento"
          help="Marca quem já pagou ou contribuiu. O app não recebe dinheiro."
          checked={d.modules.payments}
          onChange={(payments) => patch({ modules: { ...d.modules, payments } })}
        />
      </section>
      <section className="space-y-3">
        <div>
          <h2 className="font-display text-lg font-semibold">
            Como {w.o}s nov{w.o}s começam
          </h2>
          <p className="text-sm text-muted-foreground">
            Vale para {w.o}s {w.many} de todos e para os novos grupos. Cada grupo e cada {w.one}{" "}
            pode mudar o seu, e o que já existe fica como está.
          </p>
        </div>
        <ControlsFields
          value={d.controls}
          modules={d.modules}
          onChange={(controls) => patch({ controls })}
        />
      </section>
    </FormPage>
  );
}
