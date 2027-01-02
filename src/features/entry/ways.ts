import { HandHeart, UserCheck } from "lucide-react";
import type { EntryKind } from "@/domain/types";

/** The ways into the community, in the order they are shown. */
export const wayKinds: EntryKind[] = ["welcome", "registration"];

/** How each one is shown to the team and to whoever sets it up. */
export const ways = {
  welcome: {
    icon: HandHeart,
    title: "Primeira vez",
    help: "Para quem quer conhecer a comunidade.",
    /** Which way someone came by. */
    came: "Primeira vez",
    path: "primeira-vez",
    page: "quero-conhecer",
  },
  registration: {
    icon: UserCheck,
    title: "Já participo",
    help: "Para quem já participa e ainda não está no app.",
    came: "Já participava",
    path: "ja-participo",
    page: "ja-participo",
  },
} as const satisfies Record<EntryKind, object>;

export const wayOf = (path: string) => wayKinds.find((kind) => ways[kind].path === path);
