import type { LinkProps } from "@tanstack/react-router";
import { Cake, CalendarHeart, HandHeart, Link2, type LucideIcon } from "lucide-react";
import { agendaFor } from "@/domain/agenda";
import { birthdaysAround } from "@/domain/birthdays";
import { dayOf, daysBetween, relativeDay } from "@/domain/dates";
import { waitingFor } from "@/domain/entry";
import { callName } from "@/domain/people";
import type { RuleContext } from "@/domain/permissions";
import { wordsFor } from "@/domain/terms";
import type { PlaceKey } from "@/domain/types";
import type { AppState } from "@/store/state";

interface Place {
  icon: LucideIcon;
  title: (app: AppState) => string;
  /** For the menu, where a long name does not fit. */
  short?: string;
  /** What it is for, where it is turned on and off. */
  help: string;
  /** Where it is set up, in the resource itself. */
  settings?: LinkProps["to"];
  /** What is there now: second line of the card in Comunidade. */
  detail: (app: AppState, ctx: RuleContext) => string;
  /** How many wait for the team; while there are any, the card says so instead. */
  waiting?: (app: AppState) => number;
}

/**
 * How each resource with a screen of its own is shown, in the bottom menu, in Comunidade and in the
 * settings. None of them has to be changed to receive a new one: see docs/arquitetura.md.
 */
export const places: Record<PlaceKey, Place> = {
  events: {
    icon: CalendarHeart,
    title: (app) => wordsFor(app.settings.term).Many,
    help: "A agenda, com quem vai, presença e valores.",
    settings: "/encontros/configurar",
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
    help: "Mostra quem faz aniversário, se a pessoa permitir.",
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
    help: "Site, fotos, chave Pix e o que mais ajudar.",
    settings: "/comunidade/links/configurar",
    detail: (app) =>
      app.settings.links.map((link) => link.title).join(", ") || "Adicionar o primeiro",
  },
  welcome: {
    icon: HandHeart,
    title: (app) => app.entrySetup.name,
    help: "Os links, as perguntas e os pedidos de quem quer entrar.",
    settings: "/comunidade/acolhimento/configurar",
    detail: () => "Ninguém esperando",
    waiting: waitingFor,
  },
};

/** What the bottom menu shows of a resource. */
export const menuItem = (key: PlaceKey, app: AppState) => ({
  key,
  icon: places[key].icon,
  label: places[key].short ?? places[key].title(app),
});
