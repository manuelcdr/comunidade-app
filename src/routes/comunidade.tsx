import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Cake, Eye, Link2, Plus, Search, Settings2, Users, type LucideIcon } from "lucide-react";
import { COMMUNITY, type GroupId } from "@/data/community";
import { AdminMenu } from "@/components/AdminMenu";
import { BirthdaysSheet, birthdayWhen } from "@/components/BirthdaysSheet";
import { CommunitySettingsSheet } from "@/components/CommunitySettingsSheet";
import { GroupCard } from "@/components/GroupCard";
import { GroupSheet } from "@/components/GroupSheet";
import { LinksSheet } from "@/components/LinksSheet";
import { NewGroupSheet } from "@/components/NewGroupSheet";
import { FilterChips, PeopleSheet } from "@/components/PeopleSheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { describePerson, findPerson, permissionsFor, useApp, useRules } from "@/lib/app-store";
import { birthdaysAround } from "@/lib/birthdays";
import { findGroups } from "@/lib/group-presentation";
import { callName } from "@/lib/people";
import { ui } from "@/lib/ui-store";

export const Route = createFileRoute("/comunidade")({
  head: () => ({
    meta: [
      { title: "Comunidade · Vila Serena" },
      {
        name: "description",
        content: "Conheça os grupos, os aniversariantes e os links da Comunidade Vila Serena.",
      },
      { property: "og:title", content: "Comunidade · Vila Serena" },
      {
        property: "og:description",
        content:
          "Encontre os grupos e conheça as atividades que aproximam a Comunidade Vila Serena.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CommunityPage,
});

type Open = "people" | "settings" | "newGroup" | "birthdays" | "links" | null;
type Filter = "all" | "powered" | "archived";

function CommunityPage() {
  const { groups, people, settings, viewer, now, ready } = useApp();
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
  const me = findPerson(people, viewer);
  const nextBirthday = birthdaysAround(people, now, 0)[0];
  const showBirthdays = settings.modules.birthdays;
  const showLinks = settings.modules.links && settings.links.length > 0;

  const menu = [
    ...(ctx.mine.has("manage_people")
      ? [{ label: "Pessoas", icon: Users, onSelect: () => setOpen("people") }]
      : []),
    ...(managesGroups
      ? [{ label: "Criar grupo", icon: Plus, onSelect: () => setOpen("newGroup") }]
      : []),
    ...(ctx.mine.has("manage_community")
      ? [
          {
            label: "Configurar a comunidade",
            icon: Settings2,
            onSelect: () => setOpen("settings"),
          },
        ]
      : []),
  ];

  return (
    <main className="mx-auto w-full max-w-xl px-4 pb-36 pt-4">
      <div className="flex min-h-11 items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-semibold leading-tight">Comunidade</h1>
        {ready && <AdminMenu label="Opções da comunidade" items={menu} />}
      </div>
      {!ready ? (
        <div role="status" aria-label="Carregando a comunidade" className="mt-4 space-y-3">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-[4.5rem] animate-pulse rounded-2xl border border-border/80 bg-card motion-reduce:animate-none"
            />
          ))}
        </div>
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
                <Tile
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
                <Tile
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
            <div className="relative mt-3">
              <Search
                aria-hidden
                className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                aria-label="Buscar grupos"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar grupos"
                className="h-11 rounded-xl bg-card pl-10 text-base md:text-base"
              />
            </div>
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

          <button
            type="button"
            onClick={() => ui.set({ personaOpen: true })}
            className="mt-10 flex min-h-16 w-full items-center gap-3 rounded-2xl border border-dashed border-foreground/25 px-4 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Eye aria-hidden className="h-5 w-5 shrink-0 text-muted-foreground" />
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-bold">Modo de teste: vendo como {me?.name}</span>
              <span className="block text-sm text-muted-foreground">
                {me && describePerson(ctx, me)}
              </span>
            </span>
            <span className="text-sm font-bold text-primary">Trocar</span>
          </button>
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

/** Half-width shortcut to a resource of the community. */
function Tile({
  icon: Icon,
  title,
  detail,
  onOpen,
}: {
  icon: LucideIcon;
  title: string;
  detail: string;
  onOpen: () => void;
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      aria-haspopup="dialog"
      onClick={onOpen}
      className="h-auto min-w-0 flex-col items-start gap-2 whitespace-normal rounded-2xl border border-border/80 bg-card px-4 py-3 text-left shadow-sm hover:bg-card hover:ring-1 hover:ring-border focus-visible:ring-2"
    >
      <Icon aria-hidden className="!size-6 text-primary" />
      <span className="w-full min-w-0">
        <span className="block text-base font-extrabold leading-tight">{title}</span>
        <span className="mt-0.5 block truncate text-sm font-semibold text-muted-foreground">
          {detail}
        </span>
      </span>
    </Button>
  );
}
