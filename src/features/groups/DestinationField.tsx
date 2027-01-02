import { ShieldAlert } from "lucide-react";
import { destinations } from "@/domain/permissions";
import { listText } from "@/domain/text";
import type { GroupId, GroupState } from "@/domain/types";
import { fieldLabel } from "@/components/field-styles";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAccessTexts } from "@/features/groups/access-texts";
import { useApp, useRules } from "@/store/hooks";

const NONE = "-";

/** Group where people will enter without anyone choosing it for each one. */
export function DestinationField({
  id,
  label,
  none,
  value,
  allowed = () => true,
  onChange,
}: {
  id: string;
  label: string;
  /** Text of not going to any. Without it, one has to be chosen. */
  none?: string;
  value: GroupId | undefined;
  allowed?: (group: GroupState) => boolean;
  onChange: (group: GroupId | undefined) => void;
}) {
  const { groups } = useApp();
  const offered = destinations(useRules()).filter((g) => g.id === value || allowed(g));
  const chosen = value ? groups[value] : undefined;
  // What somebody else chose stays in view, even when this person could not choose it.
  const list = chosen && !offered.includes(chosen) ? [chosen, ...offered] : offered;
  return (
    <div className="space-y-2">
      <label htmlFor={id} className={fieldLabel}>
        {label}
      </label>
      <Select
        value={chosen ? chosen.id : none ? NONE : ""}
        onValueChange={(next) => onChange(next === NONE ? undefined : next)}
      >
        <SelectTrigger id={id} className="h-11 rounded-xl bg-card text-base">
          <SelectValue placeholder="Escolher" />
        </SelectTrigger>
        <SelectContent>
          {none && (
            <SelectItem value={NONE} className="min-h-11">
              {none}
            </SelectItem>
          )}
          {list.map((g) => (
            <SelectItem key={g.id} value={g.id} className="min-h-11">
              {g.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {chosen && <PowerNotice group={chosen} />}
    </div>
  );
}

/** Entering a group with accesses gives them: whoever chooses or approves has to know. */
export function PowerNotice({ group }: { group: GroupState }) {
  const texts = useAccessTexts();
  if (!group.accesses.length) return null;
  return (
    <p
      role="status"
      className="flex gap-2 rounded-xl bg-destructive/10 p-3 text-left text-sm text-foreground"
    >
      <ShieldAlert aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
      <span>
        <b>{group.name}</b> dá acessos. Quem entrar vai poder{" "}
        {listText(group.accesses.map((key) => texts[key].verb))}.
      </span>
    </p>
  );
}
