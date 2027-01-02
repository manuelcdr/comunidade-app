import { useState } from "react";
import { toast } from "sonner";
import { readTerm, terms, wordsFor } from "@/domain/terms";
import { SwitchRow } from "@/components/SwitchRow";
import { TermField } from "@/components/TermField";
import { usePlaces } from "@/features/places/use-places";
import { FormPage } from "@/features/shell/FormPage";
import { PageGate } from "@/features/shell/InnerPage";
import { useGoBack } from "@/features/shell/use-go-back";
import { placePath } from "@/lib/page-path";
import { communityActions } from "@/store/actions/community";
import { useApp, useRules, useWords } from "@/store/hooks";

/** What the agenda is called and what it offers. How each event works is decided in it or in a template. */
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
  const { settings } = useApp();
  const [initial] = useState(() => ({
    term: settings.term,
    modules: settings.modules,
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
        communityActions.saveSettings({ term, modules: d.modules });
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
          help={`Cada ${w.one} diz se dá para levar alguém de fora, e quantos.`}
          checked={d.modules.guests}
          onChange={(guests) => patch({ modules: { ...d.modules, guests } })}
        />
        <SwitchRow
          title="Controle de pagamento"
          help={`Cada ${w.one} diz se marca quem pagou ou contribuiu. O app não recebe dinheiro.`}
          checked={d.modules.payments}
          onChange={(payments) => patch({ modules: { ...d.modules, payments } })}
        />
      </section>
    </FormPage>
  );
}
