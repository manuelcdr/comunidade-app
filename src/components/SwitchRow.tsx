import type { ReactNode } from "react";
import { Switch } from "@/components/ui/switch";

/** Something that is on or off, with the whole row as target. */
export function SwitchRow({
  title,
  help,
  checked,
  disabled,
  onChange,
}: {
  title: string;
  help?: ReactNode;
  checked: boolean;
  disabled?: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label className="flex min-h-14 cursor-pointer items-center justify-between gap-3 rounded-xl border border-border bg-card p-3 text-sm">
      <span className="min-w-0">
        <span className="block font-bold">{title}</span>
        {help && <span className="block text-muted-foreground">{help}</span>}
      </span>
      <Switch checked={checked} disabled={disabled ?? false} onCheckedChange={onChange} />
    </label>
  );
}
