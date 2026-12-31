import { longDayLabel, timeLabel } from "@/domain/dates";
import { capitalize } from "@/domain/text";

/** "Sábado, 16 de janeiro, às 15:00" */
export const whenLabel = (date: Date) => `${capitalize(longDayLabel(date))}, às ${timeLabel(date)}`;
