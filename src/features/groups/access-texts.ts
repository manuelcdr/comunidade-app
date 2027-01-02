import type { newcomerWords, Words } from "@/domain/terms";
import type { AccessKey, EntrySetup } from "@/domain/types";
import { useApp, useNewcomerWords, useWords } from "@/store/hooks";

export interface AccessText {
  /** Completes "Quem participa poderá …". */
  verb: string;
  help: string;
}

/** In the words of this community, names of the modules included. */
export const useAccessTexts = () =>
  accessTexts(useWords(), useNewcomerWords(), useApp().entrySetup);

const accessTexts = (
  w: Words,
  newcomer: ReturnType<typeof newcomerWords>,
  setup: EntrySetup,
): Record<AccessKey, AccessText> => ({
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
  see_newcomers: {
    verb: `ver o nome de ${newcomer.many} que confirmaram presença`,
    help: "As outras pessoas veem só quantos são.",
  },
  manage_welcome: {
    verb: `cuidar de ${setup.welcome.name}: receber os pedidos de quem está chegando`,
    help: "Marca horários, vê as respostas e libera a pessoa.",
  },
  manage_registrations: {
    verb: `cuidar de ${setup.registration.name}: aprovar quem já participa e quer entrar no app`,
    help: "Vê as respostas e escolhe os grupos da pessoa.",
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
