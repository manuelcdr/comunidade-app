import { useId } from "react";
import { Lock } from "lucide-react";
import { asksDetail, emptyAnswer, type AnswerDraft } from "@/domain/entry-form";
import type { Question } from "@/domain/types";
import { ErrorText } from "@/components/ErrorText";
import { fieldInput, fieldLabel } from "@/components/field-styles";
import { OptionCard } from "@/components/OptionCard";
import { SegmentedControl } from "@/components/SegmentedControl";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

const yesNo = [
  { value: "Sim", label: "Sim" },
  { value: "Não", label: "Não" },
];

const area = "mt-1.5 min-h-24 rounded-xl bg-card text-base font-normal md:text-base";

/** One question of the community, in the shape its kind asks for. */
export function QuestionField({
  question: q,
  value = emptyAnswer,
  error,
  onChange,
}: {
  question: Question;
  value?: AnswerDraft | undefined;
  error?: string | undefined;
  onChange: (value: AnswerDraft) => void;
}) {
  const id = useId();
  const set = (patch: Partial<AnswerDraft>) => onChange({ ...value, ...patch });
  const typed = q.kind === "short" || q.kind === "number" || q.kind === "date";
  const describe = { "aria-invalid": Boolean(error), "aria-describedby": `${id}-help` };
  return (
    <div id={`q-${q.id}`}>
      <label
        htmlFor={typed || q.kind === "long" ? id : undefined}
        className={cn(fieldLabel, error && "text-destructive")}
      >
        {q.label}
        {q.required && " *"}
      </label>
      {q.help && <p className="text-sm text-muted-foreground">{q.help}</p>}
      {typed && (
        <Input
          id={id}
          {...describe}
          type={q.kind === "date" ? "date" : "text"}
          inputMode={q.kind === "number" ? "decimal" : undefined}
          maxLength={200}
          value={value.text}
          onChange={(e) => set({ text: e.target.value })}
          className={fieldInput}
        />
      )}
      {q.kind === "long" && (
        <Textarea
          id={id}
          {...describe}
          maxLength={2000}
          value={value.text}
          onChange={(e) => set({ text: e.target.value })}
          className={area}
        />
      )}
      {q.kind === "yesno" && (
        <SegmentedControl
          label={q.label}
          options={yesNo}
          value={value.text}
          onChange={(text) => set({ text })}
          className="mt-1.5"
        />
      )}
      {asksDetail(q, value) && (
        <label className={cn(fieldLabel, "mt-3 animate-in fade-in slide-in-from-top-1")}>
          {q.detail}
          {q.required && " *"}
          <Textarea
            maxLength={2000}
            value={value.detail}
            onChange={(e) => set({ detail: e.target.value })}
            className={area}
          />
        </label>
      )}
      {(q.kind === "one" || q.kind === "many") && (
        <div
          role={q.kind === "one" ? "radiogroup" : "group"}
          aria-label={q.label}
          className="mt-1.5 space-y-2"
        >
          {q.options.map((option) => {
            const on = q.kind === "one" ? value.text === option : value.many.includes(option);
            return (
              <OptionCard
                key={option}
                multiple={q.kind === "many"}
                on={on}
                title={option}
                onSelect={() =>
                  q.kind === "one"
                    ? set({ text: on && !q.required ? "" : option })
                    : set({
                        many: on ? value.many.filter((o) => o !== option) : [...value.many, option],
                      })
                }
              />
            );
          })}
        </div>
      )}
      <div id={`${id}-help`}>
        {q.reserved && (
          <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted-foreground">
            <Lock aria-hidden className="h-4 w-4 shrink-0" />
            Só quem cuida dos pedidos vê esta resposta.
          </p>
        )}
        <ErrorText className="mt-1.5">{error}</ErrorText>
      </div>
    </div>
  );
}
