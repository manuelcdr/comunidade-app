import { momentLabel } from "@/domain/dates";
import type { RequestStage } from "@/domain/entry";
import type { talkWords } from "@/domain/terms";
import { capitalize } from "@/domain/text";
import type { EntryRequest, Talk } from "@/domain/types";

/** warm: waits for someone · good: is in · quiet: nothing to do. */
export type Tone = "warm" | "good" | "quiet";

export function stageText(
  stage: RequestStage,
  request: EntryRequest,
  talk: Talk | undefined,
  t: ReturnType<typeof talkWords>,
  newcomer: { one: string },
): { badge: string; tone: Tone; detail: string } {
  const decided = request.decidedAt ? momentLabel(request.decidedAt).slice(0, 5) : "";
  switch (stage) {
    case "scheduled":
      return {
        badge: "Aguardando",
        tone: "quiet",
        detail: `${t.One} em ${talk ? momentLabel(talk.date) : ""}`,
      };
    case "deciding":
      return {
        badge: request.kind === "welcome" ? "Decidir" : "A aprovar",
        tone: "warm",
        detail: talk ? `${t.One} em ${momentLabel(talk.date)}` : `Pedido de ${day(request)}`,
      };
    case "reschedule":
      return {
        badge: "Remarcar",
        tone: "warm",
        detail: request.missedTalk
          ? `Não veio ${t.o === "a" ? "à" : "ao"} ${t.one}`
          : `Sem ${t.one} marcad${t.o}`,
      };
    case "newcomer":
      return { badge: capitalize(newcomer.one), tone: "good", detail: `Entrou em ${decided}` };
    case "member":
      return { badge: "Já participa", tone: "good", detail: `Entrou em ${decided}` };
    case "left":
      return { badge: "Saiu", tone: "quiet", detail: "Cadastro desativado" };
    case "declined":
      return { badge: "Agora não", tone: "quiet", detail: `Decidido em ${decided}` };
  }
}

const day = (request: EntryRequest) => momentLabel(request.at).slice(0, 5);
