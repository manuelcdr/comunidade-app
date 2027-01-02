import { ArrowLeft, Plus, Trash2, X } from "lucide-react";
import type { FormStep, Question, QuestionKind } from "@/domain/types";
import { fieldInput, fieldLabel } from "@/components/field-styles";
import { SheetFooter } from "@/components/SheetFooter";
import { SwitchRow } from "@/components/SwitchRow";
import { useCloseOnBack } from "@/components/use-close-on-back";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { questionKinds } from "@/features/entry/setup/question-kinds";
import { cn } from "@/lib/utils";

/** One question, in place of the settings. It belongs to the same draft, saved at the end. */
export function QuestionEditor({
  steps,
  id,
  onChange,
  onClose,
}: {
  steps: FormStep[];
  id: string;
  onChange: (steps: FormStep[]) => void;
  onClose: () => void;
}) {
  useCloseOnBack(true, onClose);
  const step = steps.find((s) => s.questions.some((q) => q.id === id));
  const q = step?.questions.find((x) => x.id === id);
  if (!step || !q) return null;
  const without = steps.map((s) => ({ ...s, questions: s.questions.filter((x) => x.id !== id) }));
  const set = (patch: Partial<Question>) =>
    onChange(
      steps.map((s) => ({
        ...s,
        questions: s.questions.map((x) => (x.id === id ? { ...x, ...patch } : x)),
      })),
    );
  const choices = q.kind === "one" || q.kind === "many";
  return (
    <div className="flex flex-1 flex-col animate-in fade-in slide-in-from-right-4 duration-200">
      <div className="sticky top-0 z-10 flex min-h-16 items-center gap-2 border-b border-border/70 bg-background px-2 py-2 typing:static">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-11 w-11 shrink-0 rounded-full"
          aria-label="Voltar às perguntas"
          onClick={onClose}
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <p className="font-display text-xl font-semibold leading-tight">Pergunta</p>
      </div>
      <div className="flex-1 space-y-5 px-5 pb-8 pt-4">
        <label className={fieldLabel}>
          O que perguntar *
          <Input
            value={q.label}
            maxLength={160}
            onChange={(e) => set({ label: e.target.value })}
            className={fieldInput}
          />
        </label>
        <label className={fieldLabel}>
          Ajuda <span className="font-normal text-muted-foreground">(opcional)</span>
          <Input
            value={q.help}
            maxLength={160}
            placeholder="Aparece embaixo da pergunta"
            onChange={(e) => set({ help: e.target.value })}
            className={fieldInput}
          />
        </label>
        <div>
          <label htmlFor="question-kind" className={fieldLabel}>
            Como responder
          </label>
          <Select
            value={q.kind}
            onValueChange={(kind) =>
              set({
                kind: kind as QuestionKind,
                options:
                  (kind === "one" || kind === "many") && q.options.length < 2
                    ? ["", ""]
                    : q.options,
              })
            }
          >
            <SelectTrigger id="question-kind" className="mt-1.5 h-11 rounded-xl bg-card">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(questionKinds).map(([kind, label]) => (
                <SelectItem key={kind} value={kind} className="min-h-11">
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {choices && (
          <fieldset className="space-y-2">
            <legend className={fieldLabel}>Opções</legend>
            {q.options.map((option, i) => (
              <div key={i} className="flex items-center gap-1">
                <Input
                  aria-label={`Opção ${i + 1}`}
                  placeholder={`Opção ${i + 1}`}
                  value={option}
                  maxLength={80}
                  onChange={(e) =>
                    set({ options: q.options.map((o, j) => (j === i ? e.target.value : o)) })
                  }
                  className={cn(fieldInput, "mt-0 flex-1")}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Remover opção ${i + 1}`}
                  className="h-11 w-11 rounded-full text-muted-foreground"
                  onClick={() => set({ options: q.options.filter((_, j) => j !== i) })}
                >
                  <X aria-hidden className="h-4 w-4" />
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="secondary"
              className="h-11 w-full rounded-xl font-bold"
              onClick={() => set({ options: [...q.options, ""] })}
            >
              <Plus aria-hidden className="h-4 w-4" />
              Adicionar opção
            </Button>
          </fieldset>
        )}
        {q.kind === "yesno" && (
          <label className={fieldLabel}>
            Se responder “Sim”, perguntar também{" "}
            <span className="font-normal text-muted-foreground">(opcional)</span>
            <Input
              value={q.detail}
              maxLength={120}
              placeholder="Ex.: Conte um pouco mais"
              onChange={(e) => set({ detail: e.target.value })}
              className={fieldInput}
            />
          </label>
        )}
        {steps.length > 1 && (
          <div>
            <label htmlFor="question-step" className={fieldLabel}>
              Etapa
            </label>
            <Select
              value={step.id}
              onValueChange={(to) =>
                onChange(
                  without.map((s) => (s.id === to ? { ...s, questions: [...s.questions, q] } : s)),
                )
              }
            >
              <SelectTrigger id="question-step" className="mt-1.5 h-11 rounded-xl bg-card">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {steps.map((s, i) => (
                  <SelectItem key={s.id} value={s.id} className="min-h-11">
                    {s.title || `Etapa ${i + 1}`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
        <div className="space-y-2">
          <SwitchRow
            title="Obrigatória"
            checked={q.required}
            onChange={(required) => set({ required })}
          />
          <SwitchRow
            title="Reservada"
            help="Só quem cuida dos pedidos vê a resposta, e a pessoa é avisada disso. Use para saúde e outros assuntos delicados."
            checked={q.reserved}
            onChange={(reserved) => set({ reserved })}
          />
        </div>
        <Button
          type="button"
          variant="ghost"
          className="h-11 rounded-xl px-2 text-destructive hover:text-destructive"
          onClick={() => {
            onChange(without);
            onClose();
          }}
        >
          <Trash2 aria-hidden className="h-4 w-4" />
          Remover pergunta
        </Button>
      </div>
      <SheetFooter>
        <Button type="button" className="h-11 w-full rounded-xl font-bold" onClick={onClose}>
          Concluir
        </Button>
      </SheetFooter>
    </div>
  );
}
