import { useState } from "react";
import { BookOpen, Clock, Gift, HandCoins, HandHeart, MapPin, Phone, Users } from "lucide-react";
import { toast } from "sonner";
import { timeLabel } from "@/domain/dates";
import {
  confirmationOf,
  confirmPresence,
  hasStarted,
  headcount,
  isPast,
  mainGroup,
  presenceState,
  undoWithdraw,
  updateParticipation,
  withdraw,
} from "@/domain/events";
import { groupOrCommunity } from "@/domain/groups";
import { tiersOf, tierText } from "@/domain/money";
import { hasNewcomers } from "@/domain/newcomers";
import { eventPermissions } from "@/domain/permissions";
import type { CommunityEvent } from "@/domain/types";
import { AdminMenu, type AdminMenuItems } from "@/components/AdminMenu";
import { Disclosure } from "@/components/Disclosure";
import { ConfirmedPeople } from "@/features/events/card/ConfirmedPeople";
import type { CancelStyle } from "@/features/events/card/ConfirmedButton";
import { MainAction } from "@/features/events/card/MainAction";
import { MyPart } from "@/features/events/card/MyPart";
import { MyPresenceSheet } from "@/features/events/card/MyPresenceSheet";
import { PersonLine } from "@/features/events/card/PersonLine";
import { colorText } from "@/lib/colors";
import { haptic } from "@/lib/haptic";
import { coverSource } from "@/lib/pictures";
import { cn } from "@/lib/utils";
import type { EventChange } from "@/store/actions/events";
import { useApp, useRules } from "@/store/hooks";
import { ui } from "@/store/ui-store";
import { SymbolGlyph } from "@/symbols/SymbolGlyph";

/** One event in the agenda, with everything a participant needs in the card itself. */
export function EventCard({
  event,
  onChange,
  menu = [],
  cancelStyle = "tap",
}: {
  event: CommunityEvent;
  /** Applies a change over the latest version of the event. */
  onChange: (change: EventChange) => void;
  menu?: AdminMenuItems;
  /** Only the comparison page asks for another one. */
  cancelStyle?: CancelStyle;
}) {
  const app = useApp();
  const ctx = useRules();
  const [adjusting, setAdjusting] = useState(false);

  const { viewer, now, groups, people } = app;
  const perms = eventPermissions(event, ctx);
  const state = presenceState(event, viewer, now);
  const group = groupOrCommunity(groups, mainGroup(event));
  const mine = confirmationOf(event, viewer);
  const past = isPast(event, now);
  const started = hasStarted(event, now);
  const tiers = tiersOf(event);
  const { controls } = perms;
  const guestLimit = controls.guests ? controls.guestLimit : 0;
  const confirmed =
    event.capacity != null ? `${headcount(event)}/${event.capacity}` : `${headcount(event)}`;

  const confirm = () => {
    if (tiers.length > 1) {
      setAdjusting(true);
      return;
    }
    haptic();
    onChange((e, at) => confirmPresence(e, viewer, at));
  };
  const cancel = () => {
    onChange((e, at) => withdraw(e, viewer, at));
    toast("Presença cancelada", {
      action: { label: "Desfazer", onClick: () => onChange((e) => undoWithdraw(e, event, viewer)) },
    });
  };

  return (
    <article className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-[0_1px_3px_oklch(0.4_0.05_60/0.1),0_4px_14px_-6px_oklch(0.4_0.05_60/0.14)]">
      {event.cover && (
        <img src={coverSource(event.cover)} alt="" loading="lazy" className="block h-auto w-full" />
      )}
      <div className="px-5 pt-4">
        <div className="flex min-h-11 items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 font-display text-lg font-semibold text-foreground">
            <Clock aria-hidden className="h-5 w-5 text-muted-foreground" />
            {timeLabel(event.date)}
            {started && !past && event.status === "active" && (
              <span className="rounded-full bg-accent/15 px-2.5 py-1 font-sans text-xs font-bold text-accent">
                Já começou
              </span>
            )}
          </span>
          <AdminMenu label={`Gerenciar ${event.title}`} items={menu} />
        </div>

        <h3 className="mt-1 flex items-start gap-2 font-display text-xl font-semibold leading-snug tracking-tight">
          <SymbolGlyph
            symbol={event.symbol ?? group.icon}
            label={group.name}
            className={cn("mt-1 h-5 w-5 shrink-0 text-xl", colorText[event.color ?? group.color])}
          />
          <span>{event.title}</span>
        </h3>

        <div className="mt-2.5 space-y-1.5">
          {event.location.trim() && (
            <p className="flex items-start gap-2 text-sm font-semibold text-foreground/80">
              <MapPin aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{event.location}</span>
            </p>
          )}
          {state !== "canceled" && <ContributionLine event={event} />}
        </div>
      </div>

      <div className="px-5 pt-3.5">
        <MainAction
          event={event}
          canParticipate={perms.canParticipate}
          cancelStyle={cancelStyle}
          onConfirm={confirm}
          onCancel={cancel}
        />
        {event.status === "active" && !past && (
          <MyPart
            event={event}
            mine={mine}
            open={state === "open" && perms.canParticipate}
            editable={!started}
            guestLimit={guestLimit}
            payment={controls.payment}
            onAdjust={() => setAdjusting(true)}
          />
        )}
      </div>

      <div className="mt-3.5">
        {perms.showConfirmed === "count" && (
          <div className="flex min-h-11 items-center gap-2.5 border-t border-border/70 px-5 py-3 text-sm font-bold text-foreground/80">
            <Users aria-hidden className="h-4 w-4 text-muted-foreground" />
            Confirmados · {confirmed}
          </div>
        )}
        {perms.showConfirmed === "list" && (
          <Disclosure icon={Users} label={`Confirmados · ${confirmed}`}>
            <ConfirmedPeople
              event={event}
              people={people}
              viewer={viewer}
              separate={hasNewcomers(app.settings.modules)}
              seeNewcomers={perms.seeNewcomers}
              reserved={controls.showConfirmed !== "list"}
            />
          </Disclosure>
        )}
        {event.guidance.length > 0 && (
          <Disclosure icon={BookOpen} label="Orientações">
            <ul className="space-y-1.5">
              {event.guidance.map((item, index) => (
                <li
                  key={index}
                  className="flex gap-2 text-sm leading-relaxed text-muted-foreground"
                >
                  <span
                    aria-hidden
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary/60"
                  />
                  {item}
                </li>
              ))}
            </ul>
          </Disclosure>
        )}
        {event.contacts.length > 0 && (
          <Disclosure icon={Phone} label="Contatos da organização">
            <ul className="space-y-3">
              {event.contacts.map((contact) => (
                <li key={contact.personId ?? contact.phone}>
                  <PersonLine
                    person={contact}
                    detail={contact.role}
                    onOpen={() =>
                      ui.openPerson({ personId: contact.personId, contact, reference: true })
                    }
                  />
                </li>
              ))}
            </ul>
          </Disclosure>
        )}
      </div>

      {adjusting && (
        <MyPresenceSheet
          event={event}
          viewer={viewer}
          now={now}
          guestLimit={guestLimit}
          onClose={() => setAdjusting(false)}
          onSave={(choice) => {
            haptic();
            onChange((e, at) =>
              confirmationOf(e, viewer)
                ? updateParticipation(e, viewer, at, choice)
                : confirmPresence(e, viewer, at, choice),
            );
            toast(mine ? "Participação atualizada" : "Presença confirmada");
          }}
        />
      )}
    </article>
  );
}

function ContributionLine({ event }: { event: CommunityEvent }) {
  const { kind } = event.contribution;
  const Icon = kind === "gratuito" ? Gift : kind === "voluntario" ? HandHeart : HandCoins;
  const tiers = tiersOf(event);
  return (
    <p className="flex items-start gap-2 text-sm font-semibold text-foreground/80">
      <Icon aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
      <span>
        {kind === "gratuito"
          ? "Gratuito"
          : kind === "voluntario"
            ? "Contribuição voluntária"
            : tiers.map((t) => tierText(t, tiers.length === 1)).join(" · ")}
      </span>
    </p>
  );
}
