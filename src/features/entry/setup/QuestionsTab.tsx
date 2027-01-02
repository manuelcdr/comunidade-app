import { useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, Lock, Plus, Trash2 } from "lucide-react";
import { blankQuestion, blankStep, moveItem } from "@/domain/entry-form";
import { wayIn } from "@/domain/entry-ways";
import type { FormStep } from "@/domain/types";
import { Confirm } from "@/components/Confirm";
import { SwitchRow } from "@/components/SwitchRow";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { SetupTabProps } from "@/features/entry/setup/WaySetupPage";
import { questionKinds } from "@/features/entry/setup/question-kinds";
import { useApp } from "@/store/hooks";

const icon = "h-11 w-10 shrink-0 rounded-full text-muted-foreground";

/** The questions of the community, in steps. Order is changed with buttons, which every hand can use. */
export function QuestionsTab({
  way,
  onChange,
  onEdit,
}: SetupTabProps & { onEdit: (questionId: string) => void }) {
  const [removing, setRemoving] = useState<FormStep | null>(null);
  const { settings } = useApp();
  const { steps } = way;
  const setStep = (id: string, patch: Partial<FormStep>) =>
    onChange({ steps: steps.map((s) => (s.id === id ? { ...s, ...patch } : s)) });
  const remove = (id: string) => onChange({ steps: steps.filter((s) => s.id !== id) });
  return (
    <>
      <p className="text-sm text-muted-foreground">
        A pessoa passa por estas etapas, uma de cada vez. Pergunte só o que for mesmo usar.
      </p>
      <FixedStep
        number={1}
        title="Seus dados"
        help={way.profile ? "Nome, telefone e perfil" : "Nome e telefone"}
      >
        <SwitchRow
          title="Pedir também o perfil"
          help={
            way.profile
              ? "Apelido, aniversário, foto e o que os outros veem."
              : "A pessoa completa o perfil depois de entrar."
          }
          checked={way.profile}
          onChange={(profile) => onChange({ profile })}
        />
      </FixedStep>
      {steps.map((step, index) => (
        <section
          key={step.id}
          aria-label={step.title || `Etapa ${index + 2}`}
          className="overflow-hidden rounded-2xl border border-border bg-card"
        >
          <div className="bg-primary/10 px-3 pb-3 pt-1">
            <div className="flex items-center">
              <p className="flex-1 text-sm font-bold text-muted-foreground">Etapa {index + 2}</p>
              <Move
                name={step.title || "etapa"}
                first={index === 0}
                last={index === steps.length - 1}
                onMove={(by) => onChange({ steps: moveItem(steps, index, by) })}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Remover etapa ${step.title}`}
                className={icon}
                onClick={() => (step.questions.length ? setRemoving(step) : remove(step.id))}
              >
                <Trash2 aria-hidden className="h-4 w-4" />
              </Button>
            </div>
            <Input
              aria-label={`Título da etapa ${index + 2}`}
              placeholder="Título da etapa"
              value={step.title}
              maxLength={50}
              onChange={(e) => setStep(step.id, { title: e.target.value })}
              className="h-11 rounded-xl bg-card text-base font-bold md:text-base"
            />
          </div>
          <div className="px-3 pb-2">
            <ul>
              {step.questions.map((q, i) => (
                <li
                  key={q.id}
                  className="flex items-center border-t border-border/70 first:border-0"
                >
                  <button
                    type="button"
                    aria-label={`Editar pergunta: ${q.label || "sem texto"}`}
                    onClick={() => onEdit(q.id)}
                    className="min-h-14 min-w-0 flex-1 rounded-lg px-2 py-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span className="block text-sm font-semibold">
                      {q.label || "Pergunta sem texto"}
                      {q.required && " *"}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {questionKinds[q.kind]}
                      {q.reserved && " · Reservada"}
                    </span>
                  </button>
                  <Move
                    name={q.label || "pergunta"}
                    first={i === 0}
                    last={i === step.questions.length - 1}
                    onMove={(by) =>
                      setStep(step.id, { questions: moveItem(step.questions, i, by) })
                    }
                  />
                </li>
              ))}
            </ul>
            <Button
              type="button"
              variant="ghost"
              className="mt-1 h-11 w-full rounded-xl font-bold text-primary hover:bg-secondary hover:text-primary"
              onClick={() => {
                const question = blankQuestion();
                setStep(step.id, { questions: [...step.questions, question] });
                onEdit(question.id);
              }}
            >
              <Plus aria-hidden className="h-4 w-4" />
              Adicionar pergunta
            </Button>
          </div>
        </section>
      ))}
      <Button
        type="button"
        variant="secondary"
        className="h-11 w-full rounded-xl font-bold"
        onClick={() => onChange({ steps: [...steps, blankStep()] })}
      >
        <Plus aria-hidden className="h-4 w-4" />
        Adicionar etapa
      </Button>
      {(way.talk || wayIn(settings, way).chooseEvent) && (
        <FixedStep
          number={steps.length + 2}
          title="Quando fica bom?"
          help="As datas que a equipe abriu"
        />
      )}
      <Confirm
        open={removing !== null}
        title={`Remover “${removing?.title ?? ""}”?`}
        body="As perguntas desta etapa saem junto. O que já foi respondido continua guardado."
        action="Remover"
        danger
        onCancel={() => setRemoving(null)}
        onConfirm={() => {
          if (removing) remove(removing.id);
          setRemoving(null);
        }}
      />
    </>
  );
}

/** Steps the app always puts at the ends; shown so that the whole way is in sight. */
function FixedStep({
  number,
  title,
  help,
  children,
}: {
  number: number;
  title: string;
  help: string;
  /** What the community may still choose in it. */
  children?: ReactNode;
}) {
  return (
    <div className="space-y-3 rounded-2xl border border-dashed border-border p-3">
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-muted-foreground">Etapa {number}</p>
          <p className="text-base font-bold">{title}</p>
          <p className="text-sm text-muted-foreground">{help}</p>
        </div>
        <Lock aria-label="Etapa fixa" className="h-4 w-4 shrink-0 text-muted-foreground" />
      </div>
      {children}
    </div>
  );
}

function Move({
  name,
  first,
  last,
  onMove,
}: {
  name: string;
  first: boolean;
  last: boolean;
  onMove: (by: -1 | 1) => void;
}) {
  if (first && last) return null;
  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={`Subir: ${name}`}
        disabled={first}
        className={icon}
        onClick={() => onMove(-1)}
      >
        <ArrowUp aria-hidden className="h-4 w-4" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={`Descer: ${name}`}
        disabled={last}
        className={icon}
        onClick={() => onMove(1)}
      >
        <ArrowDown aria-hidden className="h-4 w-4" />
      </Button>
    </>
  );
}
