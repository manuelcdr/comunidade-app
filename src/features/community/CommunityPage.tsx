import { Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { effectiveMembers, findGroups } from "@/domain/groups";
import { permissionsFor } from "@/domain/permissions";
import { COMMUNITY, type GroupId } from "@/domain/types";
import { FilterChips } from "@/components/FilterChips";
import { LoadingCards } from "@/components/LoadingCards";
import { SearchField } from "@/components/SearchField";
import { Button } from "@/components/ui/button";
import { CommunityHeading } from "@/features/community/CommunityHeading";
import { ShortcutTile } from "@/features/community/ShortcutTile";
import { ViewingAs } from "@/features/demo/ViewingAs";
import { GroupCard } from "@/features/groups/GroupCard";
import { CompleteProfile } from "@/features/people/CompleteProfile";
import { places } from "@/features/places/places";
import { usePlaces } from "@/features/places/use-places";
import { placePath } from "@/lib/page-path";
import { useApp, useRules } from "@/store/hooks";
import { ui, useUi, type GroupFilter } from "@/store/ui-store";

/** Main page that is always in the menu: the whole community, its groups and what is not in the menu. */
export function CommunityPage() {
  const app = useApp();
  const { groups, ready } = app;
  const { groupQuery: query, groupFilter: chosen } = useUi();
  const ctx = useRules();
  const { inCommunity, home } = usePlaces();

  const managesGroups = ctx.mine.has("manage_groups");
  const known = findGroups(groups, query).filter((g) => permissionsFor(ctx, g.id).canSee);
  const archived = known.some((g) => g.archived);
  // Someone without the access may have been given a filter that no longer exists.
  const filter: GroupFilter =
    !managesGroups || (chosen === "archived" && !archived) ? "all" : chosen;
  const visible = known.filter((g) =>
    filter === "archived" ? g.archived : !g.archived && (filter === "all" || g.accesses.length > 0),
  );
  const count = (id: GroupId) => effectiveMembers(groups, id, ctx.everyone).length;

  return (
    <main className="mx-auto w-full max-w-xl px-4 pb-36 pt-4">
      <CommunityHeading />
      {!ready ? (
        <LoadingCards
          label="Carregando a comunidade"
          count={4}
          className="space-y-3"
          cardClassName="h-[4.5rem]"
        />
      ) : (
        <>
          {!home && <CompleteProfile />}
          <GroupCard
            group={groups[COMMUNITY]!}
            count={permissionsFor(ctx, COMMUNITY).viewParticipants ? count(COMMUNITY) : undefined}
          />
          {inCommunity.length > 0 && (
            <div className="mt-3 grid grid-cols-1 gap-3 min-[360px]:grid-cols-2">
              {inCommunity.map((key) => (
                <ShortcutTile
                  key={key}
                  icon={places[key].icon}
                  title={places[key].title(app)}
                  detail={places[key].detail(app, ctx)}
                  to={placePath(key, false)}
                />
              ))}
            </div>
          )}

          <section aria-labelledby="groups-title" className="mt-6">
            <div className="flex min-h-11 items-center justify-between gap-3">
              <h2 id="groups-title" className="font-display text-xl font-semibold leading-tight">
                Grupos
              </h2>
              {managesGroups && (
                <Button
                  asChild
                  variant="ghost"
                  className="-mr-2 h-11 rounded-xl px-3 font-bold text-primary hover:text-primary"
                >
                  <Link to="/comunidade/novo-grupo">
                    <Plus aria-hidden className="h-4 w-4" />
                    Criar grupo
                  </Link>
                </Button>
              )}
            </div>
            <SearchField
              label="Buscar grupos"
              value={query}
              onChange={(groupQuery) => ui.set({ groupQuery })}
              className="mt-2"
            />
            {managesGroups && (
              <FilterChips
                label="Filtrar grupos"
                className="mt-3"
                options={[
                  ["all", "Todos"],
                  ["powered", "Com acessos"],
                  ...(archived ? ([["archived", "Arquivados"]] as [GroupFilter, string][]) : []),
                ]}
                value={filter}
                onChange={(groupFilter) => ui.set({ groupFilter })}
              />
            )}
            <div className="mt-3 space-y-3">
              {visible.map((group) => {
                const p = permissionsFor(ctx, group.id);
                return (
                  <GroupCard
                    key={group.id}
                    group={group}
                    participates={p.isMember}
                    count={p.manager ? count(group.id) : undefined}
                    seeAccesses={p.seeAccesses}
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

          <ViewingAs />
        </>
      )}
    </main>
  );
}
