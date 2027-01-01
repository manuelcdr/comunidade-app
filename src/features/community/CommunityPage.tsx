import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Cake, HandHeart, Link2, Plus, UserCheck } from "lucide-react";
import { birthdaysAround, birthdayWhen } from "@/domain/birthdays";
import { needsAttention, requestStage } from "@/domain/entry";
import { effectiveMembers, findGroups } from "@/domain/groups";
import { callName } from "@/domain/people";
import { inEntryTeam, permissionsFor } from "@/domain/permissions";
import { countText } from "@/domain/text";
import { COMMUNITY, type GroupId } from "@/domain/types";
import { FilterChips } from "@/components/FilterChips";
import { LoadingCards } from "@/components/LoadingCards";
import { SearchField } from "@/components/SearchField";
import { Button } from "@/components/ui/button";
import { LinksSheet } from "@/features/community/LinksSheet";
import { ShortcutTile } from "@/features/community/ShortcutTile";
import { ViewingAs } from "@/features/demo/ViewingAs";
import { EntrySheet } from "@/features/entry/team/EntrySheet";
import { GroupCard } from "@/features/groups/GroupCard";
import { BirthdaysSheet } from "@/features/people/BirthdaysSheet";
import { useApp, useRules } from "@/store/hooks";
import { ui, useUi, type GroupFilter } from "@/store/ui-store";

type Open = "birthdays" | "links" | null;

/** Second main page: groups, birthdays, links and what the administration does. */
export function CommunityPage() {
  const app = useApp();
  const { groups, people, settings, now, ready } = app;
  const { entry, groupQuery: query, groupFilter: chosen } = useUi();
  const ctx = useRules();
  const [open, setOpen] = useState<Open>(null);

  const managesGroups = ctx.mine.has("manage_groups");
  const known = findGroups(groups, query).filter((g) => permissionsFor(ctx, g.id).canSee);
  const archived = known.some((g) => g.archived);
  // Someone without the access may have been given a filter that no longer exists.
  const filter: GroupFilter =
    !managesGroups || (chosen === "archived" && !archived) ? "all" : chosen;
  const visible = known.filter((g) =>
    filter === "archived" ? g.archived : !g.archived && (filter === "all" || g.accesses.length > 0),
  );
  const nextBirthday = birthdaysAround(people, now, 0)[0];
  const showBirthdays = settings.modules.birthdays;
  const entries = (["welcome", "registration"] as const).filter((kind) => inEntryTeam(ctx, kind));
  const showLinks = settings.modules.links && settings.links.length > 0;

  const count = (id: GroupId) => effectiveMembers(groups, id, ctx.everyone).length;

  return (
    <main className="mx-auto w-full max-w-xl px-4 pb-36 pt-4">
      <h1 className="font-display text-2xl font-semibold leading-tight">Comunidade</h1>
      {!ready ? (
        <LoadingCards
          label="Carregando a comunidade"
          count={4}
          className="mt-4 space-y-3"
          cardClassName="h-[4.5rem]"
        />
      ) : (
        <>
          <div className="mt-4">
            <GroupCard
              group={groups[COMMUNITY]!}
              count={permissionsFor(ctx, COMMUNITY).viewParticipants ? count(COMMUNITY) : undefined}
            />
          </div>
          {(showBirthdays || showLinks) && (
            <div
              className={`mt-3 grid gap-3 ${showBirthdays && showLinks ? "grid-cols-1 min-[360px]:grid-cols-2" : "grid-cols-1"}`}
            >
              {showBirthdays && (
                <ShortcutTile
                  icon={Cake}
                  title="Aniversariantes"
                  detail={
                    nextBirthday
                      ? `${birthdayWhen(nextBirthday.offset)}: ${callName(nextBirthday.person)}`
                      : "Ninguém nos próximos dias"
                  }
                  onOpen={() => setOpen("birthdays")}
                />
              )}
              {showLinks && (
                <ShortcutTile
                  icon={Link2}
                  title="Links úteis"
                  detail={settings.links.map((l) => l.title).join(", ")}
                  onOpen={() => setOpen("links")}
                />
              )}
            </div>
          )}

          {entries.length > 0 && (
            <div
              className={`mt-3 grid gap-3 ${entries.length > 1 ? "grid-cols-1 min-[360px]:grid-cols-2" : "grid-cols-1"}`}
            >
              {entries.map((kind) => {
                const waiting = app.requests.filter(
                  (r) => r.kind === kind && needsAttention(requestStage(r, app, now)),
                ).length;
                return (
                  <ShortcutTile
                    key={kind}
                    icon={kind === "welcome" ? HandHeart : UserCheck}
                    title={app.entrySetup[kind].name}
                    detail={
                      waiting
                        ? `${countText(waiting, "pedido espera", "pedidos esperam")} você`
                        : "Nada esperando você"
                    }
                    onOpen={() => ui.set({ entry: kind })}
                  />
                );
              })}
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

      {ready && entry && <EntrySheet kind={entry} onClose={() => ui.set({ entry: null })} />}
      {open === "birthdays" && <BirthdaysSheet onClose={() => setOpen(null)} />}
      {open === "links" && <LinksSheet onClose={() => setOpen(null)} />}
    </main>
  );
}
