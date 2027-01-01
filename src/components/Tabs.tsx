import { cn } from "@/lib/utils";

/** Sections of a sheet; hidden when there is only one. */
export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
  label,
}: {
  tabs: [T, string][];
  value: T;
  onChange: (t: T) => void;
  label?: string;
}) {
  if (tabs.length < 2) return null;
  return (
    <div
      role="tablist"
      aria-label={label}
      className="mx-5 mb-3 flex shrink-0 gap-1 rounded-xl bg-secondary p-1"
    >
      {tabs.map(([key, text]) => (
        <button
          key={key}
          role="tab"
          type="button"
          aria-selected={value === key}
          onClick={() => onChange(key)}
          className={cn(
            "min-h-11 min-w-0 flex-auto rounded-lg px-1 font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            tabs.length > 3
              ? "text-xs min-[390px]:text-[13px]"
              : "text-xs min-[340px]:text-[13px] min-[390px]:text-sm",
            value === key ? "bg-card text-foreground shadow-sm" : "text-muted-foreground",
          )}
        >
          {text}
        </button>
      ))}
    </div>
  );
}
