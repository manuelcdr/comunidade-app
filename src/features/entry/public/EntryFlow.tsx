import { useEffect, useRef, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { acceptsWelcome } from "@/domain/entry";
import {
  missingIn,
  readAnswers,
  readContact,
  stepSymbol,
  stepSymbols,
  visibleSteps,
  type AnswerDrafts,
} from "@/domain/entry-form";
import { newId } from "@/domain/ids";
import type { EntryConfig, EntryKind, EntryRequest, WelcomeConfig } from "@/domain/types";
import { CheckRow } from "@/components/CheckRow";
import { ErrorText } from "@/components/ErrorText";
import { Button } from "@/components/ui/button";
import { ContactStep } from "@/features/entry/public/ContactStep";
import { Opening } from "@/features/entry/public/Opening";
import { QuestionField } from "@/features/entry/public/QuestionField";
import { SentMessage } from "@/features/entry/public/SentMessage";
import { StepsPath } from "@/features/entry/public/StepsPath";
import { ScheduleFields } from "@/features/entry/ScheduleFields";
import { cn } from "@/lib/utils";
import { entryActions } from "@/store/actions/entry";
import { useApp } from "@/store/hooks";

const blankRequest = (kind: EntryKind): EntryRequest => ({
  id: newId("pedido"),
  kind,
  at: new Date(),
  name: "",
  phone: "",
  whatsapp: true,
  answers: [],
  agreed: "",
  ...(kind === "registration" && { profile: { privacy: { birthday: false, whatsapp: false } } }),
  status: "waiting",
  notes: "",
});

/** Each step arrives with a short movement, so that the change is noticed. */
const enter = "animate-in fade-in slide-in-from-right-4 duration-300 motion-reduce:animate-none";

/** Opening, contact, the questions of the community, times to choose, and what happens next. */
export function EntryFlow({
  kind,
  config,
  step: given,
  onStep,
  preview,
}: {
  kind: EntryKind;
  config: EntryConfig;
  /** 0 is the opening. */
  step: number;
  onStep: (step: number, replace?: boolean) => void;
  /** Shown to whoever is setting it up: goes everywhere and sends nothing. */
  preview?: boolean;
}) {
  const app = useApp();
  const top = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState(() => blankRequest(kind));
  const [answers, setAnswers] = useState<AnswerDrafts>({});
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState("");
  const [missing, setMissing] = useState<Record<string, string>>({});
  const [sent, setSent] = useState<EntryRequest | null>(null);

  const welcome = kind === "welcome" ? (config as WelcomeConfig) : null;
  const questions = visibleSteps(config);
  const schedules = Boolean(welcome && (welcome.talk || welcome.chooseEvent));
  const total = 1 + questions.length + (schedules ? 1 : 0);
  // Reloading in the middle loses what was typed, so it starts again.
  const step = Math.min(preview || draft.name ? given : Math.min(given, 1), total);
  const last = step === total;
  const current = step >= 2 ? questions[step - 2] : undefined;

  useEffect(() => {
    top.current?.scrollIntoView({ block: "start" });
    if (step) top.current?.focus({ preventScroll: true });
  }, [step, sent]);

  const patch = (values: Partial<EntryRequest>) => {
    setError("");
    setDraft((d) => ({ ...d, ...values }));
  };
  const go = (to: number, replace?: boolean) => {
    setError("");
    setMissing({});
    onStep(to, replace);
  };

  /** Says what is missing in the step on screen; true when it may go on. */
  const complete = () => {
    if (preview) return true;
    if (step === 1) {
      const contact = readContact(draft, app.now);
      if ("error" in contact) {
        setError(contact.error ?? "");
        return false;
      }
      patch(contact);
    }
    const gaps = current ? missingIn(current, answers) : [];
    if (gaps.length) {
      setMissing(Object.fromEntries(gaps.map((g) => [g.id, g.error])));
      document.getElementById(`q-${gaps[0]!.id}`)?.scrollIntoView({ block: "center" });
      return false;
    }
    return true;
  };

  const send = () => {
    if (preview) return onStep(0);
    const contact = readContact(draft, app.now);
    if ("error" in contact) return go(1);
    if (welcome?.chooseEvent && !draft.eventId)
      return setError("Escolha uma data para participar.");
    if (welcome?.talk && !draft.talkId) return setError("Escolha um dos horários.");
    if (!agreed) return setError("Marque a autorização para enviar.");
    const request: EntryRequest = {
      ...draft,
      ...contact,
      at: new Date(),
      answers: readAnswers(config, answers),
      agreed: config.declaration,
    };
    const gone = entryActions.send(request);
    if (gone) {
      patch(gone === "event" ? { eventId: undefined, talkId: undefined } : { talkId: undefined });
      return setError("Este horário acabou de ser ocupado. Escolha outro.");
    }
    setSent(request);
  };

  if (sent) return <SentMessage request={sent} config={config} />;
  if (step === 0)
    return (
      <Opening
        config={config}
        welcome={welcome}
        open={Boolean(preview) || !welcome || acceptsWelcome(app, welcome, app.now)}
        onStart={() => go(1)}
      />
    );

  const path = [
    { title: "Seus dados", symbol: stepSymbols.contact },
    ...questions.map((q) => ({ title: q.title, symbol: stepSymbol(q) })),
    ...(schedules ? [{ title: "Quando fica bom?", symbol: stepSymbols.schedule }] : []),
  ];
  return (
    <form
      noValidate
      className="flex flex-1 flex-col"
      onSubmit={(e) => {
        e.preventDefault();
        if (complete()) {
          if (last) send();
          else go(step + 1);
        }
      }}
    >
      <div
        ref={top}
        tabIndex={-1}
        className="mx-4 mt-4 scroll-mt-4 rounded-3xl bg-primary/10 px-4 pb-4 pt-3 outline-none"
      >
        <StepsPath
          steps={path}
          current={step}
          onBack={(to) => (preview ? go(to) : window.history.go(to - step))}
        />
        <div key={step} className={cn("mt-3", enter)}>
          <p className="text-sm font-bold text-muted-foreground">
            Passo {step} de {total}
          </p>
          <h1 className="font-display text-2xl font-semibold leading-tight">
            {path[step - 1]?.title}
          </h1>
        </div>
      </div>
      <div key={step} className={cn("flex-1 space-y-6 px-4 pb-6 pt-6", enter)}>
        {step === 1 && <ContactStep value={draft} onChange={patch} />}
        {current?.questions.map((q) => (
          <QuestionField
            key={q.id}
            question={q}
            value={answers[q.id]}
            error={missing[q.id]}
            onChange={(answer) => {
              setMissing(({ [q.id]: _gone, ...rest }) => rest);
              setAnswers((all) => ({ ...all, [q.id]: answer }));
            }}
          />
        ))}
        {welcome && !current && step > 1 && (
          <ScheduleFields
            config={welcome}
            eventId={draft.eventId}
            talkId={draft.talkId}
            onChange={patch}
          />
        )}
        {last && (
          <CheckRow
            framed
            checked={agreed}
            onChange={(on) => {
              setError("");
              setAgreed(on);
            }}
          >
            {config.declaration}
          </CheckRow>
        )}
      </div>
      <div className="sticky bottom-0 z-10 border-t border-border bg-background px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
        <ErrorText className="pb-3">
          {error || (Object.keys(missing).length > 0 && "Falta responder o que está em vermelho.")}
        </ErrorText>
        <div className="grid grid-cols-[1fr_1.6fr] gap-2">
          <Button
            type="button"
            variant="ghost"
            className="h-12 rounded-xl font-bold"
            onClick={() => (preview ? go(step - 1) : window.history.back())}
          >
            <ArrowLeft aria-hidden className="h-4 w-4" />
            Voltar
          </Button>
          <Button type="submit" className="h-12 rounded-xl text-base font-bold">
            {!last ? "Continuar" : preview ? "Fim: recomeçar" : "Enviar"}
          </Button>
        </div>
      </div>
    </form>
  );
}
