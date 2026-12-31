import type { QuestionKind } from "@/domain/types";

export const questionKinds: Record<QuestionKind, string> = {
  short: "Texto curto",
  long: "Texto longo",
  yesno: "Sim ou não",
  one: "Escolher uma opção",
  many: "Escolher várias opções",
  date: "Data",
  number: "Número",
};
