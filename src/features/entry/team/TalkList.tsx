import { Settings } from "lucide-react";
import { longDayLabel, timeLabel } from "@/domain/dates";
import { isWaiting, talkPeople, talkState } from "@/domain/entry";
import { findPerson } from "@/domain/people";
import { capitalize } from "@/domain/text";
import type { EntryRequest, Talk } from "@/domain/types";
import { Button } from "@/components/ui/button";
import { RequestRow } from "@/features/entry/team/RequestRow";
import { StageBadge } from "@/features/entry/team/StageBadge";
import { useApp, useTalkWords } from "@/store/hooks";

const states = {
  open: ["Aberta", "Aberto", "good"],
  full: ["Lotada", "Lotado", "quiet"],
  closed: ["Fechada", "Fechado", "quiet"],
  past: ["Aconteceu", "Aconteceu", "quiet"],
} as const;

/** Times of the talks. The ones that passed stay while someone waits for a decision. */
export function TalkList({
  onOpenRequest,
  onEdit,
}: {
  onOpenRequest: (request: EntryRequest) => void;
  onEdit: (talk: Talk) => void;
}) {
  const { talks, requests, people, now } = useApp();
  const t = useTalkWords();
  const sorted = [...talks].sort((a, b) => a.date.getTime() - b.date.getTime());
  const past = sorted.filter(
    (talk) => talk.date <= now && talkPeople(requests, talk.id).some(isWaiting),
  );
  const next = sorted.filter((talk) => talk.date > now);

  const card = (talk: Talk) => {
    const list = talkPeople(requests, talk.id);
    const [feminine, masculine, tone] = states[talkState(talk, requests, now)];
    const leader = findPerson(people, talk.leaderId);
    return (
      <article key={talk.id} className="rounded-2xl border border-border/80 bg-card p-4 shadow-sm">
        <div className="flex items-center gap-2">
          <h3 className="flex-1 text-base font-extrabold leading-tight">
            {capitalize(longDayLabel(talk.date))}, {timeLabel(talk.date)}
          </h3>
          <StageBadge tone={tone}>{t.o === "a" ? feminine : masculine}</StageBadge>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Editar ${t.one} de ${longDayLabel(talk.date)}`}
            className="-mr-2 h-11 w-11 shrink-0 rounded-full text-muted-foreground"
            onClick={() => onEdit(talk)}
          >
            <Settings aria-hidden className="h-5 w-5" />
          </Button>
        </div>
        <p className="text-sm text-muted-foreground">
          {leader?.active ? leader.name : "Sem responsável"} · {talk.place} · {list.length} de{" "}
          {talk.capacity}
        </p>
        {list.length > 0 && (
          <div className="-mx-2 mt-2 border-t border-border/70 pt-1">
            {list.map((r) => (
              <RequestRow key={r.id} request={r} brief onOpen={() => onOpenRequest(r)} />
            ))}
          </div>
        )}
      </article>
    );
  };

  return (
    <div
      className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-5 pb-6"
      data-vaul-no-drag
    >
      {past.length > 0 && (
        <>
          <h2 className="font-display text-lg font-semibold">Aguardando decisão</h2>
          {past.map(card)}
          <h2 className="pt-3 font-display text-lg font-semibold">Próxim{t.o}s</h2>
        </>
      )}
      {next.map(card)}
      {!next.length && (
        <p role="status" className="py-6 text-center text-sm text-muted-foreground">
          {t.nenhum} {t.one} marcad{t.o}. Sem horários, a página pública avisa que ainda não há
          data.
        </p>
      )}
    </div>
  );
}
