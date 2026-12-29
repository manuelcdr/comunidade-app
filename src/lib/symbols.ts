import iconsData from "@/data/symbols/icones.json";
import suggestionNames from "@/data/symbols/sugestoes-icones.json";

/** Stored symbol: icons by catalog name, emojis by the full Unicode sequence (never normalized). */
export type SymbolValue =
  { kind: "icon"; name: string } | { kind: "emoji"; value: string; label: string };

export interface CatalogItem {
  name: string;
  labelPt: string;
  groupThemePt: string;
  keywordsPt: string[];
  keywordsEn: string[];
  relatedKeywordsPt?: string[];
  primaryKeywordsPt?: string[];
  categoryKeywordsPt?: string[];
  associationsPt?: string[];
  svg?: string;
  emoji?: string;
  skins?: { emoji: string; labelPt: string; tone: number }[];
}

export const icons = (iconsData as unknown as { icons: CatalogItem[] }).icons;
const byName = new Map(icons.map((item) => [item.name, item]));
/** Compatibility with the earlier fixed group symbols. */
const legacy: Record<string, string> = {
  flame: "fire",
  music: "music-notes",
  book: "book-open",
  utensils: "fork-knife",
  sprout: "plant",
};
export const iconByName = (name: string) => byName.get(legacy[name] ?? name);
export const iconSuggestions = (suggestionNames as string[])
  .map((name) => byName.get(name))
  .filter((item): item is CatalogItem => Boolean(item));
export const iconCategories = [...new Set(icons.map((item) => item.groupThemePt))];

let emojiCache: Promise<CatalogItem[]> | null = null;
/** Emoji catalog is loaded only when the Emojis tab opens. */
export function loadEmojis() {
  emojiCache ??= import("@/data/symbols/emojis.json").then((module) =>
    (module.default as unknown as { icons: CatalogItem[] }).icons.filter(
      (item) => item.groupThemePt !== "Comutadores",
    ),
  );
  return emojiCache;
}

export const symbolLabel = (symbol: SymbolValue) =>
  symbol.kind === "emoji" ? symbol.label : (iconByName(symbol.name)?.labelPt ?? symbol.name);

const stop = ["de", "do", "da", "dos", "das", "com", "para", "o", "a", "e", "um", "uma"];
export const normalize = (value: string) =>
  String(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
const all = (list?: string[]) => (list ?? []).map(normalize);

/** Search score from the symbol package; 0 means no match. */
export function score(item: CatalogItem, value: string) {
  const q = normalize(value)
    .split(" ")
    .filter((t) => !stop.includes(t))
    .join(" ");
  if (!q) return 0;
  const label = normalize(item.labelPt),
    name = normalize(item.name),
    pt = all(item.keywordsPt),
    en = item.groupThemePt ? [] : all(item.keywordsEn);
  if (label === q) return 1000;
  if (name === q) return 950;
  const specificity = Math.min(30, item.name.split("-").length * 3);
  if (all(item.relatedKeywordsPt).includes(q)) return 940 - specificity;
  if (all(item.primaryKeywordsPt).includes(q)) return 900 - specificity;
  if (pt.includes(q)) return 650 - specificity;
  const associations = all(item.associationsPt);
  if (associations.includes(q)) return 300 - specificity;
  if (label.startsWith(q)) return 850;
  if (name.startsWith(q)) return 800;
  const tokens = q.split(" "),
    words = [label, name, ...pt, ...en, ...all(item.categoryKeywordsPt), ...associations].flatMap(
      (t) => t.split(" "),
    );
  if (!tokens.every((token) => words.some((word) => word === token || word.startsWith(token))))
    return 0;
  return (
    400 +
    tokens.reduce(
      (s, t) => s + (label.includes(t) ? 80 : pt.some((x) => x.includes(t)) ? 60 : 20),
      0,
    ) -
    item.name.split("-").length
  );
}

export function searchCatalog(items: CatalogItem[], query: string) {
  const raw = query.trim();
  return items
    .map((item) => ({
      item,
      s:
        item.emoji && (item.emoji === raw || item.skins?.some((skin) => skin.emoji === raw))
          ? 2000
          : score(item, query),
    }))
    .filter((entry) => entry.s > 0)
    .sort((a, b) => b.s - a.s)
    .map((entry) => entry.item);
}
