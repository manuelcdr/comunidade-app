/** "/comunidade/" and "/comunidade" are the same page: static hosting adds the final slash. */
export const pagePath = (pathname: string) => pathname.replace(/\/+$/, "") || "/";

/** The two pages of the bottom menu. */
export const isMainPage = (pathname: string) => ["/", "/comunidade"].includes(pagePath(pathname));

/** What opens in a sheet over Comunidade, with an address of its own. */
export type PlaceSheet = { name: "everyone" | "birthdays" } | { name: "group"; id: string };

export function sheetOf(pathname: string): PlaceSheet | null {
  const path = pagePath(pathname);
  if (path === "/comunidade/geral") return { name: "everyone" };
  if (path === "/comunidade/aniversariantes") return { name: "birthdays" };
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
