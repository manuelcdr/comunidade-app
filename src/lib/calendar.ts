const stamp = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");
const escape = (text: string) => text.replace(/[\\;,]/g, "\\$&").replace(/\n/g, "\\n");

export interface CalendarItem {
  id: string;
  title: string;
  date: Date;
  place: string;
}

/** File every calendar opens (iPhone, Google, Outlook). Each item takes one hour. */
export const calendarFile = (items: CalendarItem[]) =>
  [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//comunidade-app//PT",
    ...items.flatMap((item) => [
      "BEGIN:VEVENT",
      `UID:${item.id}@comunidade-app`,
      `DTSTAMP:${stamp(new Date())}`,
      `DTSTART:${stamp(item.date)}`,
      `DTEND:${stamp(new Date(item.date.getTime() + 3_600_000))}`,
      `SUMMARY:${escape(item.title)}`,
      `LOCATION:${escape(item.place)}`,
      "END:VEVENT",
    ]),
    "END:VCALENDAR",
  ].join("\r\n");

export function saveToCalendar(items: CalendarItem[]) {
  const url = URL.createObjectURL(new Blob([calendarFile(items)], { type: "text/calendar" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "agenda.ics";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
