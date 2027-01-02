/** Ready forms every community starts from, short on purpose. */
import type { EntrySetup, Question } from "@/domain/types";

const question = (q: Pick<Question, "id" | "label"> & Partial<Question>): Question => ({
  kind: "short",
  help: "",
  required: false,
  reserved: false,
  options: [],
  detail: "",
  ...q,
});

export const defaultEntrySetup: EntrySetup = {
  name: "Acolhimento",
  graduateAfter: 1,
  welcome: {
    on: true,
    newcomer: true,
    invite: "Quero conhecer",
    title: "Venha nos conhecer",
    intro:
      "Antes da primeira participação, conversamos para explicar como tudo funciona e tirar dúvidas.",
    closedText: "Ainda não temos a próxima data. Atualizamos esta página sempre: volte em breve.",
    steps: [
      {
        id: "sobre",
        title: "Sobre você",
        questions: [
          question({
            id: "como-conheceu",
            label: "Como conheceu a comunidade?",
            help: "Alguém indicou, internet, redes sociais…",
            required: true,
          }),
          question({
            id: "ja-participou",
            label: "Já participou de algo parecido?",
            kind: "yesno",
          }),
        ],
      },
      {
        id: "cuidados",
        title: "Cuidados",
        questions: [
          question({
            id: "cuidado",
            label: "Tem algum cuidado que devemos saber para receber você bem?",
            kind: "yesno",
            required: true,
            reserved: true,
            detail: "Conte um pouco mais",
          }),
        ],
      },
    ],
    declaration: "Autorizo a comunidade a usar estas respostas para me receber.",
    farewell: "Escolha um lugar tranquilo e confira a internet. Começamos na hora marcada.",
    keepDays: 0,
    talk: true,
    talkTerm: "conversa",
    talkInfo: "Por vídeo, em grupo, cerca de 1 hora.",
    chooseEvent: true,
    answersFor: "team",
  },
  registration: {
    on: true,
    newcomer: false,
    invite: "Já participo",
    title: "Entre no app",
    intro: "Para quem já participa da comunidade e ainda não está no app.",
    steps: [
      {
        id: "participacao",
        title: "Sua participação",
        questions: [
          question({
            id: "desde-quando",
            label: "Desde quando participa?",
            help: "Pode ser aproximado.",
            required: true,
          }),
          question({
            id: "grupos",
            label: "De quais grupos ou atividades participa?",
            kind: "long",
          }),
        ],
      },
    ],
    declaration: "Autorizo a comunidade a guardar estes dados no meu cadastro.",
    farewell: "Alguém da comunidade vai conferir o pedido. Se precisar, falamos com você.",
    keepDays: 0,
  },
};
