import { placeKeys } from "@/domain/places";
import type { PlaceKey } from "@/domain/types";

/** "/comunidade/" and "/comunidade" are the same page: static hosting adds the final slash. */
export const pagePath = (pathname: string) => pathname.replace(/\/+$/, "") || "/";

/**
 * Each resource has one address in the bottom menu ("/aniversariantes") and another when opened from
 * Comunidade ("/comunidade/aniversariantes"). Only one of them serves at a time: see `rightAddress`.
 */
export const placeNames: Record<PlaceKey, string> = {
  events: "encontros",
  birthdays: "aniversariantes",
  links: "links",
  welcome: "acolhida",
  registration: "cadastro",
};

export const placePath = (key: PlaceKey, inMenu: boolean) =>
  `${inMenu ? "" : "/comunidade"}/${placeNames[key]}`;

/** Whole year of the birthdays, which in the menu is the page itself. */
export const birthdaysYearPath = "/comunidade/aniversariantes/todos";

/** The resource in view, in either of its addresses. */
export function placeAt(pathname: string): PlaceKey | null {
  const path = pagePath(pathname);
  if (path === birthdaysYearPath) return "birthdays";
  return (
    placeKeys.find((key) => path === placePath(key, true) || path === placePath(key, false)) ?? null
  );
}

/**
 * Where the address leads in this community, for this person: old links keep working when the menu
 * changes, and "/" opens the first of the menu.
 */
export function rightAddress(
  pathname: string,
  { menu, home }: { menu: PlaceKey[]; home: PlaceKey | null },
): string {
  const path = pagePath(pathname);
  if (path === "/") return home ? placePath(home, true) : "/comunidade";
  const key = placeAt(path);
  if (!key || menu.includes(key) !== path.startsWith("/comunidade/")) return path;
  return placePath(key, menu.includes(key));
}

/** The pages of the bottom menu. */
export const isMainPage = (pathname: string) => {
  const path = pagePath(pathname);
  return ["/", "/comunidade", ...placeKeys.map((key) => placePath(key, true))].includes(path);
};

/** What opens in a sheet over Comunidade, with an address of its own. */
export type PlaceSheet =
  { name: "everyone" | "birthdays" | "links" } | { name: "group"; id: string };

export function sheetOf(pathname: string): PlaceSheet | null {
  const path = pagePath(pathname);
  if (path === "/comunidade/geral") return { name: "everyone" };
  if (path === placePath("birthdays", false)) return { name: "birthdays" };
  if (path === placePath("links", false)) return { name: "links" };
  const id = /^\/comunidade\/grupos\/([^/]+)$/.exec(path)?.[1];
  return id ? { name: "group", id: decodeURIComponent(id) } : null;
}

/** The page in view; under a sheet, it is still Comunidade. */
export const basePage = (pathname: string) =>
  sheetOf(pathname) ? "/comunidade" : pagePath(pathname);

/** Pages that take the whole screen, with an arrow to go back. */
export const isInnerPage = (pathname: string) =>
  /^\/(comunidade|encontros)\//.test(basePage(pathname));

/** Sheet that grew into the page, and that is found again when coming back. */
export type Origin = "place" | "person" | "profile";

interface Place {
  pathname: string;
  state: { __TSR_index?: number | undefined; grewFrom?: Origin | undefined };
}

/** How the change of page looks; false when nothing moves (main pages) or the sheet moves by itself. */
export function slideOf(from: Place | undefined, to: Place): string[] | false {
  if (!from || basePage(from.pathname) === basePage(to.pathname)) return false;
  if (!isInnerPage(from.pathname) && !isInnerPage(to.pathname)) return false;
  const back =
    (to.state.__TSR_index ?? 0) < (from.state.__TSR_index ?? 0) || !isInnerPage(to.pathname);
  if (back) return [from.state.grewFrom ? "shrink" : "back"];
  return [to.state.grewFrom ? "grow" : "forward"];
}
