import { useState } from "react";
import { ArrowDown, ArrowUp, Lock, Plus, Trash2 } from "lucide-react";
import { blankQuestion, blankStep, moveItem, stepSymbol, stepSymbols } from "@/domain/entry-form";
import type { FormStep, SymbolValue } from "@/domain/types";
import { Confirm } from "@/components/Confirm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { SetupTabProps } from "@/features/entry/setup/EntrySetupSheet";
import { questionKinds } from "@/features/entry/setup/question-kinds";
import { SymbolGlyph } from "@/symbols/SymbolGlyph";
import { SymbolPicker } from "@/symbols/SymbolPicker";

const icon = "h-11 w-10 shrink-0 rounded-full text-muted-foreground";

/** The questions of the community, in steps. Order is changed with buttons, which every hand can use. */
export function QuestionsTab({
  config,
  welcome,
  onChange,
  onEdit,
  onDialog,
}: SetupTabProps & {
  onEdit: (questionId: string) => void;
  /** Lets the sheet know that a dialog is on top of it. */
  onDialog: (open: boolean) => void;
}) {
  const [removing, setRemoving] = useState<FormStep | null>(null);
  const [pickingId, setPickingId] = useState<string | null>(null);
  const { steps } = config;
  const picking = steps.find((s) => s.id === pickingId);
  const pick = (id: string | null) => {
    setPickingId(id);
    onDialog(id !== null);
  };
  const setStep = (id: string, patch: Partial<FormStep>) =>
    onChange({ steps: steps.map((s) => (s.id === id ? { ...s, ...patch } : s)) });
  const remove = (id: string) => onChange({ steps: steps.filter((s) => s.id !== id) });
  return (
    <>
      <p className="text-sm text-muted-foreground">
        A pessoa passa por estas etapas, uma de cada vez. Pergunte só o que for mesmo usar.
      </p>
      <FixedStep
        symbol={stepSymbols.contact}
        title="Seus dados"
        help={
          welcome ? "Nome e telefone" : "Nome, telefone e o que a pessoa quer mostrar no perfil"
        }
      />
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
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label={`Escolher símbolo da etapa ${step.title}`}
                onClick={() => pick(step.id)}
                className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <SymbolGlyph symbol={stepSymbol(step)} className="h-6 w-6 text-2xl" />
              </button>
              <Input
                aria-label={`Título da etapa ${index + 2}`}
                placeholder="Título da etapa"
                value={step.title}
                maxLength={50}
                onChange={(e) => setStep(step.id, { title: e.target.value })}
                className="h-11 min-w-0 flex-1 rounded-xl bg-card text-base font-bold md:text-base"
              />
            </div>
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
        onClick={() => onChange({ steps: [...steps, blankStep(steps)] })}
      >
        <Plus aria-hidden className="h-4 w-4" />
        Adicionar etapa
      </Button>
      {welcome && (welcome.talk || welcome.chooseEvent) && (
        <FixedStep
          symbol={stepSymbols.schedule}
          title="Quando fica bom?"
          help="As datas que a equipe abriu"
        />
      )}
      {picking && (
        <SymbolPicker
          value={stepSymbol(picking)}
          color="primary"
          onClose={() => pick(null)}
          onSelect={(symbol) => setStep(picking.id, { symbol })}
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
function FixedStep({ symbol, title, help }: { symbol: SymbolValue; title: string; help: string }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-dashed border-border px-3 py-2.5">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-secondary text-secondary-foreground">
        <SymbolGlyph symbol={symbol} className="h-6 w-6 text-2xl" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-bold">{title}</span>
        <span className="block text-sm text-muted-foreground">{help}</span>
      </span>
      <Lock aria-label="Etapa fixa" className="h-4 w-4 shrink-0 text-muted-foreground" />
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
