import { newId } from "@/domain/ids";
import type { UsefulLink } from "@/domain/types";

/** A new one, to be filled in. */
export const blankLink = (): UsefulLink => ({
  id: newId("link"),
  title: "",
  kind: "link",
  value: "",
  symbol: { kind: "icon", name: "globe-hemisphere-west" },
});

/** Accepts "exemplo.com" and only opens web addresses; null when it is not one. */
export function webAddress(value: string): string | null {
  const text = value.trim();
  if (!text || /\s/.test(text)) return null;
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(text) ? text : `https://${text}`;
  try {
    const url = new URL(withScheme);
    return ["http:", "https:"].includes(url.protocol) && url.hostname.includes(".")
      ? url.href
      : null;
  } catch {
    return null;
  }
}

export function readLinks(links: UsefulLink[]): { links: UsefulLink[] } | { error: string } {
  const result: UsefulLink[] = [];
  for (const link of links) {
    const title = link.title.trim();
    const value = link.kind === "link" ? webAddress(link.value) : link.value.trim();
    if (!title) return { error: "Dê um nome para cada link." };
    if (!value)
      return {
        error:
          link.kind === "link"
            ? `Confira o endereço de “${title}”.`
            : `Escreva o que será copiado em “${title}”.`,
      };
    result.push({ ...link, title, value });
  }
  return { links: result };
}
