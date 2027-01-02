/**
 * Every date of the app is read in São Paulo time, whatever the time zone of the device.
 * The fixed -03:00 is safe because Brazil has had no daylight saving time since 2019.
 */
const timeZone = "America/Sao_Paulo";

export const DAY_MS = 86_400_000;

const parts = new Intl.DateTimeFormat("en-CA", {
  timeZone,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** Values for date and time inputs: "YYYY-MM-DD" and "HH:MM". */
export function spParts(date: Date) {
  const p = Object.fromEntries(parts.formatToParts(date).map((x) => [x.type, x.value]));
  return { date: `${p["year"]}-${p["month"]}-${p["day"]}`, time: `${p["hour"]}:${p["minute"]}` };
}

export function fromSpParts(date: string, time: string): Date | null {
  const d = new Date(`${date}T${time}:00-03:00`);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** "YYYY-MM-DD": compares as text and says whether two moments are in the same day. */
export const dayOf = (date: Date) => spParts(date).date;

/** Whole days between two "YYYY-MM-DD"; positive when `to` is later. */
export const daysBetween = (from: string, to: string) =>
  Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS);

/** "19:30" */
export const timeLabel = (date: Date) =>
  date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone });

/** "05/10, 19:30" */
export const momentLabel = (date: Date) =>
  date.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    timeZone,
  });

/** "segunda, 5 de outubro", with the year when asked. */
export const longDayLabel = (date: Date, withYear = false) =>
  date
    .toLocaleDateString("pt-BR", {
      weekday: "long",
      day: "numeric",
      month: "long",
      ...(withYear && { year: "numeric" }),
      timeZone,
    })
    .replace("-feira", "");

/** "Hoje", "Em 3 dias", "Há 2 dias" */
export function relativeDay(offset: number) {
  if (offset === 0) return "Hoje";
  if (offset === 1) return "Amanhã";
  if (offset === -1) return "Ontem";
  return offset > 0 ? `Em ${offset} dias` : `Há ${-offset} dias`;
}
