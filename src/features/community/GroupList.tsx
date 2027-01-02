import { useRef } from "react";
import { flushSync } from "react-dom";
import { Link } from "@tanstack/react-router";
import { Plus, Search, X } from "lucide-react";
import { effectiveMembers } from "@/domain/groups";
import { groupsSeenBy, permissionsFor } from "@/domain/permissions";
import type { GroupId } from "@/domain/types";
import { FilterChips } from "@/components/FilterChips";
import { SearchField } from "@/components/SearchField";
import { Button } from "@/components/ui/button";
import { GroupCard } from "@/features/groups/GroupCard";
import { useRules } from "@/store/hooks";
import { ui, useUi, type GroupFilter } from "@/store/ui-store";

const iconButton = "h-11 w-11 rounded-full text-primary hover:text-primary";

/** Groups of the community. Searching, filtering and creating are rare, so they wait in two icons. */
export function GroupList() {
  const { groupSearch: searching, groupQuery: query, groupFilter: chosen } = useUi();
  const ctx = useRules();
  const field = useRef<HTMLInputElement>(null);

  const managesGroups = ctx.mine.has("manage_groups");
  const known = groupsSeenBy(ctx, query);
  const archived = known.some((g) => g.archived);
  // Someone without the access may have been given a filter that no longer exists.
  const filter: GroupFilter =
    !managesGroups || (chosen === "archived" && !archived) ? "all" : chosen;
  const visible = known.filter((g) =>
    filter === "archived" ? g.archived : !g.archived && (filter === "all" || g.accesses.length > 0),
  );
  const count = (id: GroupId) => effectiveMembers(ctx.groups, id, ctx.everyone).length;

  const toggleSearch = () => {
    // Nothing stays hidden by a search that is no longer seen.
    if (searching) return ui.set({ groupSearch: false, groupQuery: "", groupFilter: "all" });
    // The keyboard of the phone only opens if the field is focused during the tap itself.
    flushSync(() => ui.set({ groupSearch: true }));
    field.current?.focus();
  };

  return (
    <section aria-labelledby="groups-title" className="mt-6">
      <div className="flex min-h-11 items-center gap-1">
        <h2 id="groups-title" className="flex-1 font-display text-xl font-semibold leading-tight">
          Grupos
        </h2>
        {(known.length > 0 || searching) && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={searching ? "Fechar busca" : "Buscar grupos"}
            aria-expanded={searching}
            className={iconButton}
            onClick={toggleSearch}
          >
            {searching ? (
              <X aria-hidden className="!size-5" />
            ) : (
              <Search aria-hidden className="!size-5" />
            )}
          </Button>
        )}
        {managesGroups && (
          <Button asChild variant="ghost" size="icon" className={iconButton}>
            <Link to="/comunidade/novo-grupo" aria-label="Criar grupo">
              <Plus aria-hidden className="!size-5" />
            </Link>
          </Button>
        )}
      </div>
      {searching && (
        <div className="space-y-3 pb-1 pt-2 duration-200 animate-in fade-in-0 slide-in-from-top-1">
          <SearchField
            ref={field}
            label="Nome do grupo"
            value={query}
            onChange={(groupQuery) => ui.set({ groupQuery })}
          />
          {managesGroups && (
            <FilterChips
              label="Filtrar grupos"
              options={[
                ["all", "Todos"],
                ["powered", "Com acessos"],
                ...(archived ? ([["archived", "Arquivados"]] as [GroupFilter, string][]) : []),
              ]}
              value={filter}
              onChange={(groupFilter) => ui.set({ groupFilter })}
            />
          )}
        </div>
      )}
      <div className="mt-2 space-y-3">
        {visible.map((group) => {
          const p = permissionsFor(ctx, group.id);
          return (
            <GroupCard
              key={group.id}
              group={group}
              participates={p.isMember}
              count={p.manager ? count(group.id) : undefined}
            />
          );
        })}
        {visible.length === 0 && (
          <p role="status" className="py-6 text-center text-sm text-muted-foreground">
            {query
              ? "Nenhum grupo encontrado."
              : filter === "powered"
                ? "Nenhum grupo dá acessos ainda."
                : "Nenhum grupo ainda."}
          </p>
        )}
      </div>
    </section>
  );
}
