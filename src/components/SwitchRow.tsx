import { useId, type ReactNode } from "react";
import { Switch } from "@/components/ui/switch";

/** Something that is on or off, with the whole row as target. */
export function SwitchRow({
  title,
  help,
  checked,
  disabled,
  action,
  onChange,
}: {
  title: string;
  help?: ReactNode;
  checked: boolean;
  disabled?: boolean;
  /** Shortcut to what may be set up about it, apart from the target of the switch. */
  action?: ReactNode;
  onChange: (value: boolean) => void;
}) {
  const id = useId();
  return (
    <div className="flex min-h-14 items-stretch rounded-xl border border-border bg-card text-sm">
      <label htmlFor={id} className="flex min-w-0 flex-1 cursor-pointer items-center py-3 pl-3">
        <span className="min-w-0">
          <span className="block font-bold">{title}</span>
          {help && <span className="block text-muted-foreground">{help}</span>}
        </span>
      </label>
      {action && <span className="flex items-center pl-1">{action}</span>}
      <label htmlFor={id} className="flex cursor-pointer items-center pl-3 pr-3">
        <Switch id={id} checked={checked} disabled={disabled ?? false} onCheckedChange={onChange} />
      </label>
    </div>
  );
}
