import { useState } from "react";
import type { GroupId } from "@/domain/types";
import { BackHeader } from "@/components/BackHeader";
import { AdminSection } from "@/features/design-system/AdminSection";
import { ButtonsSection } from "@/features/design-system/ButtonsSection";
import { CardsSection } from "@/features/design-system/CardsSection";
import { FormsSection } from "@/features/design-system/FormsSection";
import { Foundations, Principles } from "@/features/design-system/Foundations";
import { GroupsSection } from "@/features/design-system/GroupsSection";
import { PeopleSection } from "@/features/design-system/PeopleSection";
import { SheetsSection } from "@/features/design-system/SheetsSection";
import { GroupSheet } from "@/features/groups/GroupSheet";

/** Index of the page: id of the section and its name. */
const sections = [
  ["principios", "Princípios"],
  ["admin", "Ações administrativas"],
  ["cores", "Cores"],
  ["tipografia", "Tipografia"],
  ["espacamentos", "Espaçamentos"],
  ["cantos", "Cantos"],
  ["botoes", "Botões e estados"],
  ["movimento", "Movimento"],
  ["pessoas", "Pessoas"],
  ["formularios", "Formulários"],
  ["escolhas", "Escolhas"],
  ["cards", "Cards"],
  ["grupos", "Grupos"],
  ["gavetas", "Gavetas"],
] as const;

/** Visual guide. Shows the real components, so it never gets outdated by itself. */
export function DesignSystemPage() {
  const [group, setGroup] = useState<GroupId | null>(null);
  return (
    <div className="min-h-screen">
      <BackHeader>
        <div className="min-w-0">
          <p className="font-display text-lg font-semibold leading-tight">Design System</p>
          <p className="text-xs text-muted-foreground">Identidade e componentes do app</p>
        </div>
      </BackHeader>
      <main className="mx-auto w-full max-w-xl space-y-10 px-4 pb-24 pt-4">
        <div>
          <h1 className="font-display text-2xl font-semibold leading-tight">Guia visual</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Use os nomes em negrito para pedir ajustes ou novas telas. Ex.: “use o Espaçamento L
            entre os blocos” ou “card com Canto L”.
          </p>
          <nav aria-label="Seções" className="mt-4 flex flex-wrap gap-2">
            {sections.map(([id, label]) => (
              <a
                key={id}
                href={`#${id}`}
                className="tap-target inline-flex items-center rounded-full bg-secondary px-4 text-sm font-bold text-secondary-foreground hover:bg-secondary/80"
              >
                {label}
              </a>
            ))}
          </nav>
        </div>
        <Principles />
        <AdminSection onGroup={setGroup} />
        <Foundations />
        <ButtonsSection />
        <PeopleSection />
        <FormsSection />
        <CardsSection />
        <GroupsSection onGroup={setGroup} />
        <SheetsSection />
      </main>
      <GroupSheet groupId={group} onClose={() => setGroup(null)} onOpenGroup={setGroup} />
    </div>
  );
}
