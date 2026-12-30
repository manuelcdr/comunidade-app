import { useMemo, useState } from "react";
import { ChevronRight, Search, UserPlus } from "lucide-react";
import { PersonAvatar } from "@/components/PersonAvatar";
import { PersonFormSheet } from "@/components/PersonFormSheet";
import { SheetFooter } from "@/components/sheet-parts";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import { useApp } from "@/lib/app-store";
import { searchPeople } from "@/lib/people";
import { ui } from "@/lib/ui-store";
import { cn } from "@/lib/utils";

/** Everyone registered. Only for whoever takes care of registrations. */
export function PeopleSheet({ onClose }: { onClose: () => void }) {
  const { people, settings } = useApp();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"active" | "new" | "stopped">("active");
  const [adding, setAdding] = useState(false);
  const newcomers = people.filter((p) => p.active && p.newcomer).length;
  const stopped = people.filter((p) => !p.active).length;
  const filters = [
    ["active", "Todas", true],
    ["new", `Novatos · ${newcomers}`, settings.modules.newcomers && newcomers > 0],
    ["stopped", `Desativadas · ${stopped}`, stopped > 0],
  ] as const;
  const list = useMemo(
    () =>
      searchPeople(people, search)
        .filter((p) =>
          filter === "stopped" ? !p.active : p.active && (filter === "active" || p.newcomer),
        )
        .sort((a, b) => a.name.localeCompare(b.name, "pt-BR")),
    [people, search, filter],
  );
  return (
    <>
      <Drawer open onOpenChange={(open) => !open && !adding && onClose()} autoFocus={false}>
        <DrawerContent className="mx-auto h-[94dvh] max-h-[94dvh] max-w-xl">
          <div className="shrink-0 px-5 pb-3 pt-3">
            <DrawerTitle className="font-display text-2xl font-semibold leading-tight">
              Pessoas
            </DrawerTitle>
            <DrawerDescription className="mt-1">
              {people.length - stopped} pessoas cadastradas
            </DrawerDescription>
          </div>
          <div className="relative shrink-0 px-5 pb-3">
            <Search
              aria-hidden
              className="pointer-events-none absolute left-8 top-[22px] h-4 w-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              aria-label="Buscar por nome ou telefone"
              placeholder="Buscar por nome ou telefone"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-11 rounded-xl bg-card pl-9 text-base md:text-base"
            />
          </div>
          <FilterChips
            label="Filtrar pessoas"
            className="px-5 pb-3"
            options={filters.filter((f) => f[2]).map(([key, label]) => [key, label])}
            value={filter}
            onChange={setFilter}
          />
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3" data-vaul-no-drag>
            {list.length === 0 && (
              <p role="status" className="p-3 text-sm text-muted-foreground">
                Nenhuma pessoa encontrada.
              </p>
            )}
            {list.map((p) => (
              <Button
                key={p.personId}
                type="button"
                variant="ghost"
                aria-label={`Ver perfil de ${p.name}`}
                className="h-auto min-h-14 w-full justify-start gap-3 rounded-xl px-2 text-left"
                onClick={() => ui.openPerson({ personId: p.personId })}
              >
                <PersonAvatar person={p} />
                <span className="min-w-0 flex-1 whitespace-normal">
                  <span className="block text-sm font-semibold">{p.name}</span>
                  <span className="block text-xs font-normal text-muted-foreground">
                    {p.role || p.phone}
                  </span>
                </span>
                {p.newcomer && settings.modules.newcomers && (
                  <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-bold text-secondary-foreground">
                    Novato
                  </span>
                )}
                <ChevronRight aria-hidden className="h-4 w-4 shrink-0 text-muted-foreground" />
              </Button>
            ))}
          </div>
          <SheetFooter>
            <Button
              type="button"
              className="h-11 w-full rounded-xl font-bold"
              onClick={() => setAdding(true)}
            >
              <UserPlus aria-hidden className="h-4 w-4" />
              Cadastrar pessoa
            </Button>
          </SheetFooter>
        </DrawerContent>
      </Drawer>
      {adding && <PersonFormSheet onClose={() => setAdding(false)} />}
    </>
  );
}

/** Row of filters; hidden when there is nothing to choose. */
export function FilterChips<T extends string>({
  options,
  value,
  onChange,
  label,
  className,
}: {
  options: [T, string][];
  value: T;
  onChange: (value: T) => void;
  label: string;
  className?: string;
}) {
  if (options.length < 2) return null;
  return (
    <div role="radiogroup" aria-label={label} className={cn("flex flex-wrap gap-2", className)}>
      {options.map(([key, text]) => (
        <button
          key={key}
          type="button"
          role="radio"
          aria-checked={value === key}
          onClick={() => onChange(key)}
          className={cn(
            "min-h-11 rounded-full px-4 text-sm font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            value === key
              ? "bg-foreground text-background"
              : "bg-secondary text-secondary-foreground",
          )}
        >
          {text}
        </button>
      ))}
    </div>
  );
}
