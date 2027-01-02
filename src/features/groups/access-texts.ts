import type { Words } from "@/domain/terms";
import type { AccessKey, EntrySetup } from "@/domain/types";
import { useApp, useWords } from "@/store/hooks";

export interface AccessText {
  /** Completes "Quem participa poderá …". */
  verb: string;
  help: string;
}

/** In the words of this community. */
export const useAccessTexts = () => accessTexts(useWords(), useApp().entrySetup);

const accessTexts = (w: Words, setup: EntrySetup): Record<AccessKey, AccessText> => ({
  see_all_events: {
    verb: `ver ${w.o}s ${w.many} de todos os grupos`,
    help: "Só para acompanhar. Confirmar presença continua sendo de quem é convidado.",
  },
  manage_events: {
    verb: `criar e editar ${w.many} para qualquer grupo ou para todos`,
    help: "Sem este acesso, cada administrador cria só para o próprio grupo.",
  },
  manage_attendance: {
    verb: `registrar e corrigir presenças em qualquer ${w.one}`,
    help: "Inclui e retira pessoas, mesmo depois do início. Fica registrado quem mudou.",
  },
  manage_payments: {
    verb: `anotar pagamentos e contribuições em qualquer ${w.one}`,
    help: "Vê quanto foi recebido e quanto falta.",
  },
  manage_templates: {
    verb: `criar e editar os modelos de ${w.one}`,
    help: `Os modelos ficam à disposição de quem cria ${w.many}.`,
  },
  manage_welcome: {
    verb: `cuidar de ${setup.name}: receber quem pede para entrar`,
    help: "Marca horários, vê as respostas e libera a pessoa.",
  },
  manage_people: {
    verb: "cadastrar pessoas e corrigir dados",
    help: "Vê a lista completa da comunidade.",
  },
  manage_community: {
    verb: "mudar o nome, as cores, os recursos e os links da comunidade",
    help: "Vale para todo o app.",
  },
  manage_groups: {
    verb: "criar grupos, escolher participantes e dar acessos",
    help: "Só consegue dar os acessos que também tem.",
  },
});
