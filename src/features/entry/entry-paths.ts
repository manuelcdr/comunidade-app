import type { EntryKind } from "@/domain/types";
import { placeNames } from "@/lib/page-path";

/** Name of each way in, in the addresses used by the team. */
export const entryPaths: Record<EntryKind, string> = placeNames;

export const entryOf = (path: string): EntryKind | undefined =>
  (["welcome", "registration"] as const).find((kind) => entryPaths[kind] === path);
