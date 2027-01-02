import type { EntryKind } from "@/domain/types";

/** Name of each way in, in the addresses used by the team. */
export const entryPaths: Record<EntryKind, string> = {
  welcome: "acolhida",
  registration: "cadastro",
};

export const entryOf = (path: string): EntryKind | undefined =>
  path === entryPaths.welcome
    ? "welcome"
    : path === entryPaths.registration
      ? "registration"
      : undefined;
