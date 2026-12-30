import type { ReactNode } from "react";

/** Topic of the guide, reached from the index at the top. */
export function Section({
  id,
  title,
  intro,
  children,
}: {
  id: string;
  title: string;
  intro?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-20 border-t border-border/70 pt-8">
      <h2 className="font-display text-2xl font-semibold tracking-tight">{title}</h2>
      {intro && <p className="mt-1 text-sm text-muted-foreground">{intro}</p>}
      <div className="mt-5 space-y-5">{children}</div>
    </section>
  );
}

/** One entry: official name, component in the code, when to use it and the rule to follow. */
export function Spec({
  name,
  code,
  use,
  rule,
  children,
}: {
  name: string;
  code: string;
  use: string;
  rule?: string;
  children?: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-border/80 bg-card p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h3 className="text-base font-extrabold">{name}</h3>
        <code className="rounded-md bg-secondary px-1.5 py-0.5 text-xs font-bold text-secondary-foreground">
          {code}
        </code>
      </div>
      {children && <div className="mt-4">{children}</div>}
      <p className="mt-3 text-sm text-muted-foreground">
        <span className="font-bold text-foreground/80">Uso: </span>
        {use}
      </p>
      {rule && (
        <p className="mt-1 text-sm text-muted-foreground">
          <span className="font-bold text-foreground/80">Regra: </span>
          {rule}
        </p>
      )}
    </div>
  );
}
