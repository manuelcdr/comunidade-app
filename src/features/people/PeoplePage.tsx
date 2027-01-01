import { useMemo, useState } from "react";
import { UserPlus } from "lucide-react";
import { searchPeople } from "@/domain/people";
import { permissionsFor } from "@/domain/permissions";
import { byName, capitalize } from "@/domain/text";
import { COMMUNITY } from "@/domain/types";
import { FilterChips } from "@/components/FilterChips";
import { SearchField } from "@/components/SearchField";
import { SheetFooter } from "@/components/SheetFooter";
import { Button } from "@/components/ui/button";
import { PersonFormSheet } from "@/features/people/PersonFormSheet";
import { PersonRow } from "@/features/people/PersonRow";
import { InnerPage, PageGate } from "@/features/shell/InnerPage";
import { useApp, useNewcomerWords, useRules } from "@/store/hooks";

/** Everyone registered. Only for whoever takes care of registrations. */
export function PeoplePage() {
  const allowed = permissionsFor(useRules(), COMMUNITY).viewParticipants;
  return (
    <PageGate parent="/comunidade/geral" title="Pessoas" allowed={allowed}>
      <People />
    </PageGate>
  );
}

function People() {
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
    <InnerPage
      parent="/comunidade/geral"
      eyebrow={`${people.length - stopped} cadastradas`}
      title="Pessoas"
      top={
        <>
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
        </>
      }
    >
      <div className="flex-1 px-3 pb-8 pt-2">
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
      {adding && <PersonFormSheet onClose={() => setAdding(false)} />}
    </InnerPage>
  );
}
