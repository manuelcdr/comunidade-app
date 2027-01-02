import { useNavigate } from "@tanstack/react-router";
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
import { entryPaths } from "@/features/entry/entry-paths";
import { ContactButton } from "@/features/people/ContactButton";
import { ProfilePhoto } from "@/features/people/ProfilePhoto";
import { useApp, useRules } from "@/store/hooks";
import { ui, useUi } from "@/store/ui-store";

/** What the gear opens takes the whole screen, and coming back finds the profile again. */
const grows = { grewFrom: "person" } as const;

/** The single profile of a person, opened from any list, card or group. */
export function PersonProfileSheet() {
  const { person: target } = useUi();
  const { people, settings, viewer, requests, entrySetup, talks } = useApp();
  const ctx = useRules();
  const navigate = useNavigate();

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
    <Drawer
      standing
      open={target !== null}
      onOpenChange={(open) => !open && ui.set({ person: null })}
    >
      <DrawerContent
        className="mx-auto max-h-[94dvh] max-w-xl"
        action={
          <AdminMenu
            label={`Gerenciar ${shown?.name ?? "pessoa"}`}
            items={
              person
                ? [
                    Boolean(managesPerson) && {
                      label: "Editar cadastro",
                      icon: Pencil,
                      onSelect: () =>
                        void navigate({
                          to: "/comunidade/pessoas/$pessoa",
                          params: { pessoa: person.personId },
                          state: grows,
                        }),
                    },
                    request !== undefined && {
                      label: "Respostas ao entrar",
                      icon: ClipboardList,
                      onSelect: () =>
                        void navigate({
                          to: "/comunidade/$entrada/pedidos/$pedido",
                          params: { entrada: entryPaths[request.kind], pedido: request.id },
                          state: grows,
                        }),
                    },
                    ctx.mine.has("manage_groups") && {
                      label: "Grupos e acessos",
                      icon: ShieldCheck,
                      onSelect: () =>
                        void navigate({
                          to: "/comunidade/pessoas/$pessoa/acessos",
                          params: { pessoa: person.personId },
                          state: grows,
                        }),
                    },
                  ]
                : []
            }
          />
        }
      >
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
  );
}
