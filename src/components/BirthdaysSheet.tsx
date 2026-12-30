import { Cake, ChevronRight } from "lucide-react";
import { PersonAvatar } from "@/components/PersonAvatar";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from "@/components/ui/drawer";
import { useApp } from "@/lib/app-store";
import { birthdaysAround, type BirthdayEntry } from "@/lib/birthdays";
import { ui } from "@/lib/ui-store";

export function birthdayWhen(offset: number) {
  if (offset === 0) return "Hoje";
  if (offset === 1) return "Amanhã";
  if (offset === -1) return "Ontem";
  return offset > 0 ? `Em ${offset} dias` : `Há ${-offset} dias`;
}

/** Only day and month, and only of whoever allows it. */
export function BirthdaysSheet({ onClose }: { onClose: () => void }) {
  const { people, now } = useApp();
  const list = birthdaysAround(people, now);
  const sections: [string, BirthdayEntry[]][] = [
    ["Hoje", list.filter((b) => b.offset === 0)],
    ["Próximos", list.filter((b) => b.offset > 0)],
    ["Últimos dias", list.filter((b) => b.offset < 0).reverse()],
  ];
  return (
    <Drawer open onOpenChange={(open) => !open && onClose()}>
      <DrawerContent className="mx-auto max-h-[94dvh] max-w-xl">
        <div
          className="min-h-0 space-y-5 overflow-y-auto px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-3"
          data-vaul-no-drag
        >
          <div>
            <DrawerTitle className="font-display text-2xl font-semibold">
              Aniversariantes
            </DrawerTitle>
            <DrawerDescription className="mt-1">
              Toque em alguém para mandar os parabéns.
            </DrawerDescription>
          </div>
          {list.length === 0 && (
            <div className="flex flex-col items-center gap-2 py-8 text-center text-muted-foreground">
              <Cake aria-hidden className="h-8 w-8" />
              <p className="text-sm">Nenhum aniversário nos próximos dois meses.</p>
            </div>
          )}
          {sections.map(
            ([title, entries]) =>
              entries.length > 0 && (
                <section key={title}>
                  <h3 className="text-sm font-bold">{title}</h3>
                  <div className="-mx-2 mt-1">
                    {entries.map(({ person, offset, label }) => (
                      <Button
                        key={person.personId}
                        type="button"
                        variant="ghost"
                        className="h-auto min-h-14 w-full justify-start gap-3 rounded-xl px-2 text-left"
                        aria-label={`Ver perfil de ${person.name}`}
                        onClick={() => ui.openPerson({ personId: person.personId })}
                      >
                        <PersonAvatar person={person} />
                        <span className="min-w-0 flex-1 whitespace-normal">
                          <span className="block text-base font-bold leading-tight">
                            {person.name}
                          </span>
                          <span className="block text-sm font-normal text-muted-foreground">
                            {label}
                            {offset !== 0 && ` · ${birthdayWhen(offset).toLowerCase()}`}
                          </span>
                        </span>
                        <ChevronRight
                          aria-hidden
                          className="h-4 w-4 shrink-0 text-muted-foreground"
                        />
                      </Button>
                    ))}
                  </div>
                </section>
              ),
          )}
        </div>
      </DrawerContent>
    </Drawer>
  );
}
