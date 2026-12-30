import type { Words } from "@/domain/terms";
import type { AccessKey } from "@/domain/types";

export interface AccessText {
  /** Card line: "Dá acesso a: …". */
  short: string;
  /** Completes "Quem participa poderá …". */
  verb: string;
  help: string;
}

export const accessTexts = (w: Words): Record<AccessKey, AccessText> => ({
  see_all_events: {
    short: `ver tod${w.o}s ${w.o}s ${w.many}`,
    verb: `ver ${w.o}s ${w.many} de todos os grupos`,
    help: "Só para acompanhar. Confirmar presença continua sendo de quem é convidado.",
  },
  manage_events: {
    short: w.many,
    verb: `criar e editar ${w.many} para qualquer grupo ou para todos`,
    help: "Sem este acesso, cada administrador cria só para o próprio grupo.",
  },
  manage_attendance: {
    short: "presença",
    verb: `fazer a chamada e corrigir presenças em qualquer ${w.one}`,
    help: "Inclui e retira pessoas, mesmo depois do início. Fica registrado quem mudou.",
  },
  manage_payments: {
    short: "pagamentos",
    verb: `marcar quem já pagou em qualquer ${w.one} com valor`,
    help: "Vê o total previsto e o recebido.",
  },
  manage_templates: {
    short: "modelos",
    verb: `criar e editar os modelos de ${w.one}`,
    help: `Os modelos ficam à disposição de quem cria ${w.many}.`,
  },
  see_newcomers: {
    short: "novatos",
    verb: "ver o nome dos novatos que confirmaram presença",
    help: "As outras pessoas veem só quantos são.",
  },
  manage_people: {
    short: "cadastro de pessoas",
    verb: "cadastrar pessoas e corrigir dados",
    help: "Vê a lista completa da comunidade.",
  },
  manage_community: {
    short: "configurações",
    verb: "mudar o nome, as cores, os recursos e os links da comunidade",
    help: "Vale para todo o app.",
  },
  manage_groups: {
    short: "grupos e acessos",
    verb: "criar grupos, escolher participantes e dar acessos",
    help: "Só consegue dar os acessos que também tem.",
  },
});
