import { useState } from "react";
import { Cake, MessageCircle, Pencil, ShieldCheck } from "lucide-react";
import { AdminMenu, type AdminMenuItem } from "@/components/AdminMenu";
import { PersonAccessSheet } from "@/components/PersonAccessSheet";
import { PersonFormSheet } from "@/components/PersonFormSheet";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { findPerson, useApp, useRules } from "@/lib/app-store";
import { birthdayLabel } from "@/lib/birthdays";
import { canEditPerson } from "@/lib/group-rules";
import { photoSource } from "@/lib/image";
import { initialsOf, whatsappUrl } from "@/lib/people";
import { ui, useUi } from "@/lib/ui-store";

/** Large square photo, to recognize the person. */
export function ProfilePhoto({ name, photo }: { name: string; photo?: string | undefined }) {
  return photo ? (
    <img
      src={photoSource(photo)}
      alt={`Foto de ${name}`}
      className="mx-auto mb-3 h-44 w-44 rounded-2xl object-cover ring-4 ring-secondary"
    />
  ) : (
    <span
      aria-hidden
      className="mx-auto mb-3 grid h-44 w-44 place-items-center rounded-2xl bg-secondary font-display text-3xl font-semibold text-secondary-foreground ring-4 ring-card"
    >
      {initialsOf(name)}
    </span>
  );
}

/** The single profile of a person, opened from any list, card or group. */
export function PersonProfileSheet() {
  const { person: target } = useUi();
  const { people, settings, viewer } = useApp();
  const ctx = useRules();
  const [editing, setEditing] = useState<string | null>(null);
  const [accesses, setAccesses] = useState<string | null>(null);

  const person = findPerson(people, target?.personId);
  const shown = person ?? target?.contact;
  const phone = person?.phone ?? target?.contact?.phone;
  const self = person?.personId === viewer;
  const managesPerson = person && canEditPerson(ctx.groups, viewer, person.personId, ctx.everyone);
  // Organizers and responsibles are there to be reached; other people choose.
  const showWhatsapp =
    Boolean(phone) &&
    !self &&
    (!person || target?.reference || person.privacy.whatsapp || managesPerson);
  const birthday =
    person?.birthday && person.privacy.birthday && settings.modules.birthdays
      ? birthdayLabel(person.birthday)
      : null;

  const menu: AdminMenuItem[] = person
    ? [
        ...(managesPerson
          ? [
              {
                label: "Editar cadastro",
                icon: Pencil,
                onSelect: () => setEditing(person.personId),
              },
            ]
          : []),
        ...(ctx.mine.has("manage_groups")
          ? [
              {
                label: "Grupos e acessos",
                icon: ShieldCheck,
                onSelect: () => setAccesses(person.personId),
              },
            ]
          : []),
      ]
    : [];

  return (
    <>
      <Drawer
        open={target !== null}
        onOpenChange={(open) => !open && !editing && !accesses && ui.set({ person: null })}
      >
        <DrawerContent className="mx-auto max-h-[94dvh] max-w-xl">
          <div className="absolute right-3 top-3 z-10">
            <AdminMenu label={`Gerenciar ${shown?.name ?? "pessoa"}`} items={menu} />
          </div>
          <div className="min-h-0 overflow-y-auto">
            <DrawerHeader className="items-center px-6 pb-2 pt-5 text-center sm:text-center">
              {shown && <ProfilePhoto name={shown.name} photo={shown.photo} />}
              <DrawerTitle className="font-display text-2xl font-semibold leading-tight">
                {shown?.name}
              </DrawerTitle>
              <DrawerDescription className="min-h-5 text-sm font-semibold">
                {(target?.reference && target.contact?.role) ||
                  shown?.role ||
                  "Participa da comunidade"}
              </DrawerDescription>
              {birthday && (
                <p className="flex items-center justify-center gap-2 text-sm text-foreground/80">
                  <Cake aria-hidden className="h-4 w-4 text-muted-foreground" />
                  Aniversário: {birthday}
                </p>
              )}
              {person && !person.active && (
                <p className="text-sm font-bold text-muted-foreground">Cadastro desativado</p>
              )}
            </DrawerHeader>
          </div>
          <DrawerFooter className="px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4">
            {showWhatsapp && phone ? (
              <Button
                asChild
                className="tap-target h-12 w-full rounded-xl bg-accent text-base font-bold text-accent-foreground hover:bg-accent/90"
              >
                <a href={whatsappUrl(phone)} target="_blank" rel="noreferrer">
                  <MessageCircle aria-hidden className="h-5 w-5" />
                  Conversar no WhatsApp
                </a>
              </Button>
            ) : (
              !self && (
                <p className="text-center text-sm text-muted-foreground">
                  Esta pessoa prefere não mostrar o WhatsApp.
                </p>
              )
            )}
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
      {editing && <PersonFormSheet personId={editing} onClose={() => setEditing(null)} />}
      {accesses && <PersonAccessSheet personId={accesses} onClose={() => setAccesses(null)} />}
    </>
  );
}
