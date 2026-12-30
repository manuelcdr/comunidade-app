export const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** "Ana, Bia e Caio" */
export const listText = (items: string[]) =>
  items.length < 2
    ? (items[0] ?? "")
    : `${items.slice(0, -1).join(", ")} e ${items[items.length - 1]}`;

/** "1 convidado", "3 convidados" */
export const countText = (count: number, one: string, many: string) =>
  `${count} ${count === 1 ? one : many}`;

/** For searching: no accents, no capitals, no spaces around. */
export const plain = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-BR")
    .trim();

/** Alphabetical order in Portuguese, for `sort`. */
export const byName = (a: { name: string }, b: { name: string }) =>
  a.name.localeCompare(b.name, "pt-BR");

/** Same items, in any order. */
export const sameItems = (a: string[], b: string[]) =>
  [...a].sort().join() === [...b].sort().join();
