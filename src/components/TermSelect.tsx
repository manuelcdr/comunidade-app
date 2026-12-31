import { capitalize } from "@/domain/text";
import { fieldLabel } from "@/components/field-styles";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

/** Which word this community uses for something ("visitante", "novo morador"…). */
export function TermSelect({
  id,
  label,
  options,
  value,
  onChange,
}: {
  id: string;
  label: string;
  options: Record<string, { one: string }>;
  value: string;
  onChange: (key: string) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className={fieldLabel}>
        {label}
      </label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger id={id} className="mt-1.5 h-11 rounded-xl bg-card">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {Object.entries(options).map(([key, term]) => (
            <SelectItem key={key} value={key} className="min-h-11">
              {capitalize(term.one)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
