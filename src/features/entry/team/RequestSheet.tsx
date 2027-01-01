import { useState } from "react";
import { ArrowRightLeft, CalendarClock, Lock, RotateCcw, UserRound, UserX } from "lucide-react";
import { toast } from "sonner";
import { momentLabel } from "@/domain/dates";
import { matchesOf, requestStage } from "@/domain/entry";
import { nameOf } from "@/domain/people";
import { requestPermissions } from "@/domain/permissions";
import type { EntryKind } from "@/domain/types";
import { AdminMenu } from "@/components/AdminMenu";
import { Confirm } from "@/components/Confirm";
import { SheetFooter } from "@/components/SheetFooter";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from "@/components/ui/drawer";
import { stageText } from "@/features/entry/stage-texts";
import { AcceptSheet } from "@/features/entry/team/AcceptSheet";
import { RescheduleSheet } from "@/features/entry/team/RescheduleSheet";
import { StageBadge } from "@/features/entry/team/StageBadge";
import { TeamNotes } from "@/features/entry/team/TeamNotes";
import { whenLabel } from "@/features/entry/when";
import { ContactButton } from "@/features/people/ContactButton";
import { requestActions } from "@/store/actions/entry";
import { useApp, useNewcomerWords, useRules, useTalkWords, useWords } from "@/store/hooks";
import { ui } from "@/store/ui-store";

const card = "space-y-3 rounded-2xl border border-border/80 bg-card p-4 shadow-sm";

/** Everything about one request: situation, answers, notes and the decision. */
export function RequestSheet({ id, onClose }: { id: string; onClose: () => void }) {
  const data = useApp();
  const ctx = useRules();
  const w = useWords();
  const t = useTalkWords();
  const newcomer = useNewcomerWords();
  const [open, setOpen] = useState<"accept" | "dates" | "decline" | null>(null);
  const r = data.requests.find((x) => x.id === id);
  if (!r) return null;

  const talk = data.talks.find((x) => x.id === r.talkId);
  const event = data.events.find((e) => e.id === r.eventId);
  const p = requestPermissions(r, ctx, data.entrySetup, data.talks);
  const stage = requestStage(r, data, data.now);
  const text = stageText(stage, r, talk, t, newcomer);
  const answers = r.answers.filter((a) => p.answers === "all" || !a.reserved);
  const waiting = r.status === "waiting";
  const repeated = waiting && matchesOf(data.people, r);
  const known = repeated && (repeated.owner ?? repeated.alike[0]);
  const other: EntryKind = r.kind === "welcome" ? "registration" : "welcome";
  const close = () => setOpen(null);

  return (
    <>
      <Drawer open onOpenChange={(next) => !next && !open && onClose()} autoFocus={false}>
        <DrawerContent className="mx-auto h-[94dvh] max-h-[94dvh] max-w-xl">
          <div className="flex shrink-0 items-start justify-between gap-2 px-5 pb-3 pt-3 typing:hidden">
            <div className="min-w-0">
              <DrawerTitle className="font-display text-2xl font-semibold leading-tight">
                {r.name}
              </DrawerTitle>
              <DrawerDescription asChild>
                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-sm">
                  <StageBadge tone={text.tone}>{text.badge}</StageBadge>
                  {text.detail}
                </div>
              </DrawerDescription>
            </div>
            {p.team && (
              <AdminMenu
                label={`Opções de ${r.name}`}
                items={[
                  waiting &&
                    r.kind === "welcome" && {
                      label: "Mudar as datas",
                      icon: CalendarClock,
                      onSelect: () => setOpen("dates"),
                    },
                  waiting &&
                    Boolean(talk && talk.date <= data.now && !r.missedTalk) && {
                      label: `Não veio ${t.o === "a" ? "à" : "ao"} ${t.one}`,
                      icon: UserX,
                      onSelect: () => requestActions.markMissed(r.id),
                    },
                  waiting &&
                    ctx.modules[other] && {
                      label: `Passar para ${data.entrySetup[other].name}`,
                      icon: ArrowRightLeft,
                      onSelect: () => {
                        requestActions.moveTo(r.id, other);
                        toast(`${r.name} está em ${data.entrySetup[other].name}`);
                        onClose();
                      },
                    },
                  r.status === "declined" &&
                    p.decides && {
                      label: "Reabrir o pedido",
                      icon: RotateCcw,
                      onSelect: () => requestActions.reopen(r.id),
                    },
                ]}
              />
            )}
          </div>
          <div
            className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 pb-6"
            data-vaul-no-drag
          >
            {known && p.team && (
              <p className="rounded-xl bg-secondary p-3 text-sm font-semibold">
                {repeated.owner
                  ? `Este telefone já é de ${known.name}, na lista de pessoas.`
                  : `Já existe um cadastro com o nome ${known.name}. Pode ser a mesma pessoa.`}
              </p>
            )}
            {(event || talk) && (
              <dl className={card}>
                {talk && (
                  <Fact label={t.One}>
                    {whenLabel(talk.date)}
                    <span className="block text-sm font-normal">
                      com {nameOf(data.people, talk.leaderId)} · {talk.place}
                    </span>
                  </Fact>
                )}
                {event && (
                  <Fact label={`${w.One} escolhid${w.o}`}>
                    {whenLabel(event.date)}
                    <span className="block text-sm font-normal">
                      {event.title}
                      {event.status === "canceled" && ` · cancelad${w.o}`}
                    </span>
                  </Fact>
                )}
              </dl>
            )}
            <ContactButton phone={r.phone} whatsapp={r.whatsapp} />
            <p className="-mt-2 text-center text-sm text-muted-foreground">{r.phone}</p>
            <section className={card}>
              <h3 className="font-display text-lg font-semibold leading-tight">Respostas</h3>
              {r.erased ? (
                <p className="text-sm text-muted-foreground">
                  Apagadas: passou o prazo que a comunidade escolheu para guardar.
                </p>
              ) : !p.answers ? (
                <p className="text-sm text-muted-foreground">
                  Só quem conduz {t.o} {t.one} vê as respostas.
                </p>
              ) : (
                <dl className="space-y-3">
                  {answers.map((a) => (
                    <Fact key={a.label} label={a.label} reserved={a.reserved}>
                      <span className="whitespace-pre-line font-semibold">{a.text}</span>
                    </Fact>
                  ))}
                  {!answers.length && (
                    <p className="text-sm text-muted-foreground">Nenhuma resposta para mostrar.</p>
                  )}
                </dl>
              )}
            </section>
            {p.notes && !r.erased && (
              <TeamNotes
                key={r.id}
                saved={r.notes}
                signature={
                  r.notesBy && r.notesAt
                    ? `${nameOf(data.people, r.notesBy)}, ${momentLabel(r.notesAt)}`
                    : ""
                }
                onSave={(notes) => requestActions.saveNotes(r.id, notes)}
              />
            )}
            {!waiting && r.decidedBy && (
              <p className="text-sm text-muted-foreground">
                {r.status === "accepted" ? "Entrada liberada" : "Decidido"} por{" "}
                {nameOf(data.people, r.decidedBy)}
                {r.decidedAt && `, ${momentLabel(r.decidedAt)}`}.
              </p>
            )}
          </div>
          {waiting && p.team && (
            <SheetFooter aside>
              {p.decides ? (
                <div className="grid grid-cols-[1fr_1.6fr] gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    className="h-11 rounded-xl font-bold"
                    onClick={() => setOpen("decline")}
                  >
                    Agora não
                  </Button>
                  <Button
                    type="button"
                    className="h-11 rounded-xl font-bold"
                    onClick={() => setOpen("accept")}
                  >
                    {r.kind === "welcome" ? "Liberar a entrada" : "Aprovar"}
                  </Button>
                </div>
              ) : (
                <p className="text-center text-sm text-muted-foreground">
                  Quem decide é {talk && nameOf(data.people, talk.leaderId)} ou a administração
                  geral.
                </p>
              )}
            </SheetFooter>
          )}
          {r.personId && stage !== "left" && p.team && (
            <SheetFooter aside>
              <Button
                type="button"
                variant="secondary"
                className="h-11 w-full rounded-xl font-bold"
                onClick={() => ui.openPerson({ personId: r.personId })}
              >
                <UserRound aria-hidden className="h-4 w-4" />
                Ver perfil
              </Button>
            </SheetFooter>
          )}
        </DrawerContent>
      </Drawer>
      {open === "accept" && <AcceptSheet request={r} onClose={close} />}
      {open === "dates" && <RescheduleSheet request={r} onClose={close} />}
      <Confirm
        open={open === "decline"}
        title="Marcar como “Agora não”?"
        body="O pedido sai da espera e continua no histórico. Dá para reabrir depois. O app não avisa a pessoa: fale com ela."
        action="Agora não"
        onCancel={close}
        onConfirm={() => {
          requestActions.decline(r.id);
          close();
        }}
      />
    </>
  );
}

function Fact({
  label,
  reserved,
  children,
}: {
  label: string;
  reserved?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <dt className="flex items-start gap-1.5 text-sm text-muted-foreground">
        {reserved && <Lock aria-label="Reservada" className="mt-0.5 h-4 w-4 shrink-0" />}
        {label}
      </dt>
      <dd className="text-base font-bold">{children}</dd>
    </div>
  );
}
