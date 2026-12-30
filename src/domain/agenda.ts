import { dayOf, daysBetween, longDayLabel } from "@/domain/dates";
import { isPast } from "@/domain/events";
import { eventPermissions, type RuleContext } from "@/domain/permissions";
import { capitalize } from "@/domain/text";
import type { CommunityEvent } from "@/domain/types";

export interface AgendaDay {
  /** "YYYY-MM-DD" */
  key: string;
  label: string;
  events: CommunityEvent[];
}

/** "Hoje, segunda, 5 de outubro", "Quarta, 7 de outubro"; the year only when it helps. */
export function dayLabel(date: Date, now: Date) {
  const day = dayOf(date);
  const today = dayOf(now);
  const distance = daysBetween(today, day);
  const otherYear = day.slice(0, 4) !== today.slice(0, 4);
  const text = longDayLabel(date, otherYear && distance < 0);
  if (distance === 0) return `Hoje, ${text}`;
  if (distance === 1) return `Amanhã, ${text}`;
  return capitalize(text);
}

function byDay(sorted: CommunityEvent[], now: Date): AgendaDay[] {
  const days: AgendaDay[] = [];
  for (const event of sorted) {
    const key = dayOf(event.date);
    const last = days[days.length - 1];
    if (last?.key === key) last.events.push(event);
    else days.push({ key, label: dayLabel(event.date, now), events: [event] });
  }
  return days;
}

/** The events this person may see: next ones from the closest, past ones from the latest. */
export function agendaFor(events: CommunityEvent[], ctx: RuleContext) {
  const visible = events
    .filter((e) => eventPermissions(e, ctx).visible)
    .sort((a, b) => a.date.getTime() - b.date.getTime());
  return {
    next: byDay(
      visible.filter((e) => !isPast(e, ctx.now)),
      ctx.now,
    ),
    past: byDay(visible.filter((e) => isPast(e, ctx.now)).reverse(), ctx.now),
  };
}
