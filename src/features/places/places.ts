import { Cake, CalendarHeart, HandHeart, Link2, UserCheck, type LucideIcon } from "lucide-react";
import { agendaFor } from "@/domain/agenda";
import { birthdaysAround } from "@/domain/birthdays";
import { dayOf, daysBetween, relativeDay } from "@/domain/dates";
import { needsAttention, requestStage } from "@/domain/entry";
import { callName } from "@/domain/people";
import type { RuleContext } from "@/domain/permissions";
import { wordsFor } from "@/domain/terms";
import { countText } from "@/domain/text";
import type { EntryKind, PlaceKey } from "@/domain/types";
import type { AppState } from "@/store/state";

interface Place {
  icon: LucideIcon;
  title: (app: AppState) => string;
  /** For the menu, where a long name does not fit. */
  short?: string;
  /** What is there now: second line of the card in Comunidade. */
  detail: (app: AppState, ctx: RuleContext) => string;
}

const entry = (kind: EntryKind, icon: LucideIcon): Place => ({
  icon,
  title: (app) => app.entrySetup[kind].name,
  detail: (app) => {
    const waiting = app.requests.filter(
      (r) => r.kind === kind && needsAttention(requestStage(r, app, app.now)),
    ).length;
    return waiting
      ? `${countText(waiting, "pedido espera", "pedidos esperam")} você`
      : "Nada esperando você";
  },
});

/**
 * How each resource with a screen of its own is shown, in the bottom menu, in Comunidade and in the
 * settings. None of them has to be changed to receive a new one: see docs/arquitetura.md.
 */
export const places: Record<PlaceKey, Place> = {
  events: {
    icon: CalendarHeart,
    title: (app) => wordsFor(app.settings.term).Many,
    detail: (app, ctx) => {
      const event = agendaFor(app.events, ctx).next[0]?.events[0];
      if (!event) return "Nada marcado por enquanto";
      const days = daysBetween(dayOf(app.now), dayOf(event.date));
      return `${relativeDay(Math.max(0, days))}: ${event.title}`;
    },
  },
  birthdays: {
    icon: Cake,
    title: () => "Aniversariantes",
    short: "Aniversários",
    detail: (app) => {
      const next = birthdaysAround(app.people, app.now, 0)[0];
      return next
        ? `${relativeDay(next.offset)}: ${callName(next.person)}`
        : "Ninguém nos próximos dias";
    },
  },
  links: {
    icon: Link2,
    title: () => "Links úteis",
    short: "Links",
    detail: (app) => app.settings.links.map((link) => link.title).join(", "),
  },
  welcome: entry("welcome", HandHeart),
  registration: entry("registration", UserCheck),
};

/** What the bottom menu shows of a resource. */
export const menuItem = (key: PlaceKey, app: AppState) => ({
  key,
  icon: places[key].icon,
  label: places[key].short ?? places[key].title(app),
});
