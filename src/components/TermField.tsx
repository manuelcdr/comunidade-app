import { useRef, type ReactNode } from "react";
import { blankTerm, pluralOf, withOne, wordsFor, type ReadyTerms } from "@/domain/terms";
import { capitalize } from "@/domain/text";
import type { TermChoice } from "@/domain/types";
import { fieldInput, fieldLabel } from "@/components/field-styles";
import { SegmentedControl } from "@/components/SegmentedControl";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const OWN = "own";

/**
 * Which word this community uses for something ("visitante", "novo morador"…). For a word out of
 * the list, the plural and the gender come guessed and can be corrected.
 */
export function TermField({
  id,
  label,
  ready,
  value,
  onChange,
  show = "one",
  gender,
  children,
}: {
  id: string;
  label: string;
  ready: ReadyTerms;
  value: TermChoice;
  onChange: (choice: TermChoice) => void;
  show?: "one" | "many";
  /** Asks "o" or "a", where sentences agree with the word. */
  gender?: boolean;
  /** Where the word appears. */
  children?: ReactNode;
}) {
  const input = useRef<HTMLInputElement>(null);
  const own = typeof value === "string" ? null : value;
  const word = own?.one.trim() ? wordsFor(own).one : "";
  return (
    <div>
      <label htmlFor={id} className={fieldLabel}>
        {label}
      </label>
      <Select
        value={own ? OWN : (value as string)}
        onValueChange={(key) => onChange(key === OWN ? blankTerm : key)}
      >
        <SelectTrigger id={id} className="mt-1.5 h-11 rounded-xl bg-card">
          <SelectValue />
        </SelectTrigger>
        <SelectContent
          onCloseAutoFocus={(e) => {
            // Straight to typing, instead of back to the list.
            if (!input.current || input.current.value) return;
            e.preventDefault();
            input.current.focus();
          }}
        >
          {Object.entries(ready).map(([key, term]) => (
            <SelectItem key={key} value={key} className="min-h-11">
              {capitalize(term[show])}
            </SelectItem>
          ))}
          <SelectItem value={OWN} className="min-h-11 font-bold">
            Outro: escrever
          </SelectItem>
        </SelectContent>
      </Select>
      {own && (
        <div className="mt-2 space-y-3 rounded-2xl border border-border bg-secondary/50 p-3 animate-in fade-in slide-in-from-top-1 motion-reduce:animate-none">
          <div className="grid grid-cols-2 gap-2">
            <label className={fieldLabel}>
              Para um *
              <Input
                ref={input}
                value={own.one}
                maxLength={30}
                autoCapitalize="none"
                onChange={(e) => onChange(withOne(own, e.target.value))}
                className={fieldInput}
              />
            </label>
            <label className={fieldLabel}>
              Para vários
              <Input
                value={own.many}
                maxLength={34}
                autoCapitalize="none"
                onChange={(e) => onChange({ ...own, many: e.target.value })}
                onBlur={() => !own.many.trim() && onChange({ ...own, many: pluralOf(own.one) })}
                className={fieldInput}
              />
            </label>
          </div>
          {gender && word && (
            <div>
              <span className={fieldLabel}>Como se fala?</span>
              <SegmentedControl
                label="Como se fala?"
                className="mt-1.5"
                options={[
                  { value: false, label: `o ${word}` },
                  { value: true, label: `a ${word}` },
                ]}
                value={own.feminine}
                onChange={(feminine) => onChange({ ...own, feminine })}
              />
            </div>
          )}
        </div>
      )}
      {children && <p className="mt-1.5 text-sm text-muted-foreground">{children}</p>}
    </div>
  );
}
