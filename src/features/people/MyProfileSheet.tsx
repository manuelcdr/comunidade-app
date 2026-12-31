import { useState } from "react";
import { Eye, Pencil } from "lucide-react";
import { birthdayLabel } from "@/domain/birthdays";
import { effectiveMembers } from "@/domain/groups";
import { findPerson, hasWhatsapp } from "@/domain/people";
import { listText } from "@/domain/text";
import { COMMUNITY } from "@/domain/types";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from "@/components/ui/drawer";
import { PersonFormSheet } from "@/features/people/PersonFormSheet";
import { ProfilePhoto } from "@/features/people/ProfilePhoto";
import { useApp, useRules } from "@/store/hooks";
import { ui, useUi } from "@/store/ui-store";

/** Opened from the avatar: own data, what other people see, and (for now) the test panel. */
export function MyProfileSheet() {
  const { profileOpen } = useUi();
  const { people, viewer, groups, settings } = useApp();
  const { everyone } = useRules();
  const [editing, setEditing] = useState(false);
  const me = findPerson(people, viewer);
  const mine = Object.values(groups).filter(
    (g) =>
      g.id !== COMMUNITY &&
      !g.archived &&
      effectiveMembers(groups, g.id, everyone).includes(viewer),
  );
  const shows = [
    settings.modules.birthdays && me?.birthday && me.privacy.birthday && "aniversário",
    me?.privacy.whatsapp && (hasWhatsapp(me) ? "WhatsApp" : "telefone"),
  ].filter((x): x is string => Boolean(x));
  return (
    <>
      <Drawer
        open={profileOpen}
        onOpenChange={(open) => !open && !editing && ui.set({ profileOpen: false })}
      >
        <DrawerContent className="mx-auto max-h-[94dvh] max-w-xl">
          <div
            className="min-h-0 overflow-y-auto px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-5"
            data-vaul-no-drag
          >
            <div className="text-center">
              {me && <ProfilePhoto name={me.name} photo={me.photo} />}
              <DrawerTitle className="font-display text-2xl font-semibold leading-tight">
                {me?.name}
              </DrawerTitle>
              <DrawerDescription className="mt-1 text-sm font-semibold">
                {me?.role || "Participa da comunidade"}
              </DrawerDescription>
            </div>
            <dl className="mt-5 space-y-3 rounded-2xl border border-border/80 bg-card p-4 text-sm">
              <Item
                label={me && hasWhatsapp(me) ? "Telefone e WhatsApp" : "Telefone"}
                value={me?.phone ?? ""}
              />
              <Item
                label="Aniversário"
                value={me?.birthday ? birthdayLabel(me.birthday) : "Não informado"}
              />
              <Item
                label="Grupos"
                value={mine.length ? listText(mine.map((g) => g.name)) : "Nenhum por enquanto"}
              />
              <Item
                label="As outras pessoas veem"
                value={`Nome, foto${shows.length ? `, ${listText(shows)}` : ""}`}
              />
            </dl>
            <Button
              type="button"
              className="mt-4 h-12 w-full rounded-xl text-base font-bold"
              onClick={() => setEditing(true)}
            >
              <Pencil aria-hidden className="h-4 w-4" />
              Editar meus dados
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="mt-2 h-11 w-full rounded-xl font-bold text-muted-foreground"
              onClick={() => ui.set({ profileOpen: false, personaOpen: true })}
            >
              <Eye aria-hidden className="h-4 w-4" />
              Ver o app como outra pessoa
            </Button>
          </div>
        </DrawerContent>
      </Drawer>
      {editing && <PersonFormSheet personId={viewer} onClose={() => setEditing(false)} />}
    </>
  );
}

function Item({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-bold text-muted-foreground">{label}</dt>
      <dd className="text-base font-semibold">{value}</dd>
    </div>
  );
}
