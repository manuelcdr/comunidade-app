import { DAY_MS, dayOf } from "@/domain/dates";

/** "YYYY-MM-DD" some days from now: the example is always relative to today. */
export const dayFrom = (now: Date, offset: number) =>
  dayOf(new Date(now.getTime() + offset * DAY_MS));
