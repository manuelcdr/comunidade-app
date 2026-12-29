import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Search } from "lucide-react";
import type { GroupId } from "@/data/community";
import { findGroups } from "@/lib/group-search";
import { groupStore, permissionsFor, useGroupStore } from "@/lib/group-store";
import { GroupCard } from "@/components/GroupCard";
import { GroupSheet } from "@/components/GroupSheet";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";

export const Route = createFileRoute("/comunidade")({
  head: () => ({
    meta: [
      { title: "Comunidade · Grupos da Vila Serena" },
      {
        name: "description",
        content:
          "Conheça os grupos da Comunidade Vila Serena: Coral, Convivência, Oração, Jovens e Acolhimento.",
      },
      { property: "og:title", content: "Comunidade · Grupos da Vila Serena" },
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

function CommunityPage() {
  const store = useGroupStore();
  const [openId, setOpenId] = useState<GroupId | null>(null);
  const visible = findGroups(store.query, Object.values(store.groups)).filter(
    (g) => permissionsFor(store, g.id).canSee,
  );

  return (
    <main className="mx-auto w-full max-w-xl px-4 pb-36 pt-4">
      <h1 className="font-display text-2xl font-semibold leading-tight">Comunidade</h1>
      <div className="mt-4">
        <GroupCard group={store.groups.comunidade} onOpen={(g) => setOpenId(g.id)} />
      </div>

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
            value={store.query}
            onChange={(e) => groupStore.set(() => ({ query: e.target.value }))}
            placeholder="Buscar grupos"
            className="h-11 rounded-xl bg-card pl-10 text-base md:text-base"
          />
        </div>
        <div className="mt-3 space-y-3">
          {visible.map((group) => (
            <GroupCard
              key={group.id}
              group={group}
              participates={permissionsFor(store, group.id).isMember}
              onOpen={(g) => setOpenId(g.id)}
            />
          ))}
          {visible.length === 0 && (
            <p role="status" className="py-6 text-center text-sm text-muted-foreground">
              Nenhum grupo encontrado.
            </p>
          )}
        </div>
      </section>

      <label className="mt-10 flex items-center justify-between gap-3 rounded-xl px-1 text-sm text-muted-foreground">
        Ver como administração da comunidade
        <Switch
          checked={store.communityAdmin}
          onCheckedChange={(v) => groupStore.set(() => ({ communityAdmin: v }))}
        />
      </label>
      <GroupSheet groupId={openId} onClose={() => setOpenId(null)} />
    </main>
  );
}
