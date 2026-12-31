import { useState } from "react";
import { Cake, ClipboardList, Pencil, ShieldCheck } from "lucide-react";
import { birthdayLabel } from "@/domain/birthdays";
import { findPerson, hasWhatsapp } from "@/domain/people";
import { canEditPerson, requestPermissions } from "@/domain/permissions";
import { AdminMenu } from "@/components/AdminMenu";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { RequestSheet } from "@/features/entry/team/RequestSheet";
import { ContactButton } from "@/features/people/ContactButton";
import { PersonAccessSheet } from "@/features/people/PersonAccessSheet";
import { PersonFormSheet } from "@/features/people/PersonFormSheet";
import { ProfilePhoto } from "@/features/people/ProfilePhoto";
import { useApp, useRules } from "@/store/hooks";
import { ui, useUi } from "@/store/ui-store";

/** The single profile of a person, opened from any list, card or group. */
export function PersonProfileSheet() {
  const { person: target } = useUi();
  const { people, settings, viewer, requests, entrySetup, talks } = useApp();
  const ctx = useRules();
  const [editing, setEditing] = useState<string | null>(null);
  const [answers, setAnswers] = useState<string | null>(null);
  const [accesses, setAccesses] = useState<string | null>(null);

  const person = findPerson(people, target?.personId);
  const shown = person ?? target?.contact;
  const phone = person?.phone ?? target?.contact?.phone;
  const withWhatsapp = hasWhatsapp(shown ?? {});
  const self = person?.personId === viewer;
  const managesPerson = person && canEditPerson(ctx.groups, viewer, person.personId, ctx.everyone);
  // Organizers and responsibles are there to be reached; other people choose.
  const showPhone =
    Boolean(phone) &&
    !self &&
    (!person || target?.reference || person.privacy.whatsapp || managesPerson);
  const request = requests.find(
    (r) =>
      person &&
      r.personId === person.personId &&
      requestPermissions(r, ctx, entrySetup, talks).answers,
  );
  const birthday =
    person?.birthday && person.privacy.birthday && settings.modules.birthdays
      ? birthdayLabel(person.birthday)
      : null;

  return (
    <>
      <Drawer
        open={target !== null}
        onOpenChange={(open) =>
          !open && !editing && !accesses && !answers && ui.set({ person: null })
        }
      >
        <DrawerContent className="mx-auto max-h-[94dvh] max-w-xl">
          <div className="absolute right-3 top-3 z-10">
            <AdminMenu
              label={`Gerenciar ${shown?.name ?? "pessoa"}`}
              items={
                person
                  ? [
                      Boolean(managesPerson) && {
                        label: "Editar cadastro",
                        icon: Pencil,
                        onSelect: () => setEditing(person.personId),
                      },
                      Boolean(request) && {
                        label: "Respostas ao entrar",
                        icon: ClipboardList,
                        onSelect: () => setAnswers(request?.id ?? null),
                      },
                      ctx.mine.has("manage_groups") && {
                        label: "Grupos e acessos",
                        icon: ShieldCheck,
                        onSelect: () => setAccesses(person.personId),
                      },
                    ]
                  : []
              }
            />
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
            {showPhone && phone ? (
              <ContactButton phone={phone} whatsapp={withWhatsapp} />
            ) : (
              !self && (
                <p className="text-center text-sm text-muted-foreground">
                  Esta pessoa prefere não mostrar o {withWhatsapp ? "WhatsApp" : "telefone"}.
                </p>
              )
            )}
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
      {editing && <PersonFormSheet personId={editing} onClose={() => setEditing(null)} />}
      {answers && <RequestSheet id={answers} onClose={() => setAnswers(null)} />}
      {accesses && <PersonAccessSheet personId={accesses} onClose={() => setAccesses(null)} />}
    </>
  );
}
