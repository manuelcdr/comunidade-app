import { useState } from "react";
import { Cake, Link2, Plus, Settings2, Users } from "lucide-react";
import { birthdaysAround, birthdayWhen } from "@/domain/birthdays";
import { findGroups } from "@/domain/groups";
import { callName } from "@/domain/people";
import { permissionsFor } from "@/domain/permissions";
import { COMMUNITY, type GroupId } from "@/domain/types";
import { AdminMenu } from "@/components/AdminMenu";
import { FilterChips } from "@/components/FilterChips";
import { LoadingCards } from "@/components/LoadingCards";
import { SearchField } from "@/components/SearchField";
import { LinksSheet } from "@/features/community/LinksSheet";
import { CommunitySettingsSheet } from "@/features/community/settings/CommunitySettingsSheet";
import { ShortcutTile } from "@/features/community/ShortcutTile";
import { ViewingAs } from "@/features/demo/ViewingAs";
import { GroupCard } from "@/features/groups/GroupCard";
import { GroupSheet } from "@/features/groups/GroupSheet";
import { NewGroupSheet } from "@/features/groups/NewGroupSheet";
import { BirthdaysSheet } from "@/features/people/BirthdaysSheet";
import { PeopleSheet } from "@/features/people/PeopleSheet";
import { useApp, useRules } from "@/store/hooks";

type Open = "people" | "settings" | "newGroup" | "birthdays" | "links" | null;
type Filter = "all" | "powered" | "archived";

/** Second main page: groups, birthdays, links and what the administration does. */
export function CommunityPage() {
  const { groups, people, settings, now, ready } = useApp();
  const ctx = useRules();
  const [openId, setOpenId] = useState<GroupId | null>(null);
  const [open, setOpen] = useState<Open>(null);
  const [query, setQuery] = useState("");
  const [chosen, setFilter] = useState<Filter>("all");

  const managesGroups = ctx.mine.has("manage_groups");
  const known = findGroups(groups, query).filter((g) => permissionsFor(ctx, g.id).canSee);
  const archived = known.some((g) => g.archived);
  // Someone without the access may have been given a filter that no longer exists.
  const filter: Filter = !managesGroups || (chosen === "archived" && !archived) ? "all" : chosen;
  const visible = known.filter((g) =>
    filter === "archived" ? g.archived : !g.archived && (filter === "all" || g.accesses.length > 0),
  );
  const nextBirthday = birthdaysAround(people, now, 0)[0];
  const showBirthdays = settings.modules.birthdays;
  const showLinks = settings.modules.links && settings.links.length > 0;

  const menu = [
    ctx.mine.has("manage_people") && {
      label: "Pessoas",
      icon: Users,
      onSelect: () => setOpen("people"),
    },
    managesGroups && { label: "Criar grupo", icon: Plus, onSelect: () => setOpen("newGroup") },
    ctx.mine.has("manage_community") && {
      label: "Configurar a comunidade",
      icon: Settings2,
      onSelect: () => setOpen("settings"),
    },
  ];

  return (
    <main className="mx-auto w-full max-w-xl px-4 pb-36 pt-4">
      <div className="flex min-h-11 items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-semibold leading-tight">Comunidade</h1>
        {ready && <AdminMenu label="Opções da comunidade" items={menu} />}
      </div>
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
            <GroupCard group={groups[COMMUNITY]!} onOpen={(g) => setOpenId(g.id)} />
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

          <section aria-labelledby="groups-title" className="mt-6">
            <h2 id="groups-title" className="font-display text-xl font-semibold leading-tight">
              Grupos
            </h2>
            <SearchField label="Buscar grupos" value={query} onChange={setQuery} className="mt-3" />
            {managesGroups && (
              <FilterChips
                label="Filtrar grupos"
                className="mt-3"
                options={[
                  ["all", "Todos"],
                  ["powered", "Com acessos"],
                  ...(archived ? ([["archived", "Arquivados"]] as [Filter, string][]) : []),
                ]}
                value={filter}
                onChange={setFilter}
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
                    seeAccesses={p.seeAccesses}
                    onOpen={(g) => setOpenId(g.id)}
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

      <GroupSheet groupId={openId} onClose={() => setOpenId(null)} onOpenGroup={setOpenId} />
      {open === "birthdays" && <BirthdaysSheet onClose={() => setOpen(null)} />}
      {open === "links" && <LinksSheet onClose={() => setOpen(null)} />}
      {open === "people" && <PeopleSheet onClose={() => setOpen(null)} />}
      {open === "settings" && <CommunitySettingsSheet onClose={() => setOpen(null)} />}
      {open === "newGroup" && (
        <NewGroupSheet
          onClose={() => setOpen(null)}
          onCreated={(id) => {
            setOpen(null);
            setOpenId(id);
          }}
        />
      )}
    </main>
  );
}
