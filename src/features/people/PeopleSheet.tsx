import { useMemo, useState } from "react";
import { UserPlus } from "lucide-react";
import { searchPeople } from "@/domain/people";
import { byName, capitalize } from "@/domain/text";
import { FilterChips } from "@/components/FilterChips";
import { SearchField } from "@/components/SearchField";
import { SheetFooter } from "@/components/SheetFooter";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from "@/components/ui/drawer";
import { PersonFormSheet } from "@/features/people/PersonFormSheet";
import { PersonRow } from "@/features/people/PersonRow";
import { useApp, useNewcomerWords } from "@/store/hooks";

/** Everyone registered. Only for whoever takes care of registrations. */
export function PeopleSheet({ onClose }: { onClose: () => void }) {
  const { people, settings } = useApp();
  const words = useNewcomerWords();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"active" | "new" | "stopped">("active");
  const [adding, setAdding] = useState(false);
  const newcomers = people.filter((p) => p.active && p.newcomer).length;
  const stopped = people.filter((p) => !p.active).length;
  const filters = [
    ["active", "Todas", true],
    [
      "new",
      `${capitalize(words.many)} · ${newcomers}`,
      settings.modules.newcomers && newcomers > 0,
    ],
    ["stopped", `Desativadas · ${stopped}`, stopped > 0],
  ] as const;
  const list = useMemo(
    () =>
      searchPeople(people, search)
        .filter((p) =>
          filter === "stopped" ? !p.active : p.active && (filter === "active" || p.newcomer),
        )
        .sort(byName),
    [people, search, filter],
  );
  return (
    <>
      <Drawer open onOpenChange={(open) => !open && !adding && onClose()} autoFocus={false}>
        <DrawerContent className="mx-auto h-[94dvh] max-h-[94dvh] max-w-xl">
          <div className="shrink-0 px-5 pb-3 pt-3 typing:hidden">
            <DrawerTitle className="font-display text-2xl font-semibold leading-tight">
              Pessoas
            </DrawerTitle>
            <DrawerDescription className="mt-1">
              {people.length - stopped} pessoas cadastradas
            </DrawerDescription>
          </div>
          <SearchField
            label="Buscar por nome ou telefone"
            value={search}
            onChange={setSearch}
            className="mx-5 mb-3"
          />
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
              <PersonRow
                key={p.personId}
                person={p}
                detail={p.role || p.phone}
                badge={
                  p.newcomer &&
                  settings.modules.newcomers && (
                    <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-bold text-secondary-foreground">
                      {capitalize(words.one)}
                    </span>
                  )
                }
              />
            ))}
          </div>
          <SheetFooter aside>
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
