import type { ColorKey } from "@/domain/types";

/** Symbol tinted with the group color (event cards). */
export const colorText: Record<ColorKey, string> = {
  primary: "text-primary",
  jovens: "text-grp-jovens",
  coral: "text-grp-coral",
  acolhimento: "text-grp-acolhimento",
  oracao: "text-grp-oracao",
  convivencia: "text-grp-convivencia",
};

/** Solid group color behind the symbol, with the contrasting symbol color. */
export const colorSolid: Record<ColorKey, string> = {
  primary: "bg-primary text-primary-foreground",
  jovens: "bg-grp-jovens text-primary-foreground",
  coral: "bg-grp-coral text-primary-foreground",
  acolhimento: "bg-grp-acolhimento text-primary-foreground",
  oracao: "bg-grp-oracao text-primary-foreground",
  convivencia: "bg-grp-convivencia text-foreground",
};

export const colorLabels: Record<ColorKey, string> = {
  primary: "Cor da comunidade",
  jovens: "Laranja",
  coral: "Azul",
  acolhimento: "Rosa",
  oracao: "Verde",
  convivencia: "Mostarda",
};
