import { useNavigate } from "@tanstack/react-router";
import { birthdaysAround } from "@/domain/birthdays";
import { relativeDay } from "@/domain/dates";
import { Button } from "@/components/ui/button";
import { DrawerDescription, DrawerTitle } from "@/components/ui/drawer";
import { BirthdayList } from "@/features/people/BirthdayList";
import { PlaceSheet } from "@/features/shell/PlaceSheet";
import { birthdaysYearPath } from "@/lib/page-path";
import { useApp } from "@/store/hooks";

/** Who has a birthday today and this week. Dragging it up shows the whole year. */
export function BirthdaysSheet({ open }: { open: boolean }) {
  const { people, now } = useApp();
  const navigate = useNavigate();
  const near = birthdaysAround(people, now, 0, 364);
  const week = near.filter((b) => b.offset <= 7);
  const next = week.length ? undefined : near[0];
  const grow = () => void navigate({ to: birthdaysYearPath, state: { grewFrom: "place" } });
  return (
    <PlaceSheet open={open} onGrow={grow} className="space-y-4">
      <div className="pr-12">
        <DrawerTitle className="font-display text-2xl font-semibold leading-tight">
          Aniversariantes
        </DrawerTitle>
        <DrawerDescription className="sr-only">De hoje e desta semana</DrawerDescription>
      </div>
      <BirthdayList title="Hoje" entries={week.filter((b) => b.offset === 0)} />
      <BirthdayList title="Próximos 7 dias" entries={week.filter((b) => b.offset > 0)} />
      {!week.length && (
        <p className="text-sm text-muted-foreground">Ninguém faz aniversário nesta semana.</p>
      )}
      {next && (
        <BirthdayList
          title={`O próximo é ${relativeDay(next.offset).toLowerCase()}`}
          entries={[next]}
        />
      )}
      {near.length > 0 && (
        <Button
          type="button"
          variant="secondary"
          className="h-11 w-full rounded-xl font-bold"
          onClick={grow}
        >
          Ver o ano todo
        </Button>
      )}
    </PlaceSheet>
  );
}
