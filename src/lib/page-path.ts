/** "/comunidade/" and "/comunidade" are the same page: static hosting adds the final slash. */
export const pagePath = (pathname: string) => pathname.replace(/\/+$/, "") || "/";

/** The two pages of the bottom menu. */
export const isMainPage = (pathname: string) => ["/", "/comunidade"].includes(pagePath(pathname));

/** Pages opened from a main one, with an arrow to go back. */
export const isInnerPage = (pathname: string) => pagePath(pathname).startsWith("/comunidade/");

interface Place {
  pathname: string;
  state: { __TSR_index?: number | undefined };
}

/** Which way the page slides; false when it only changes, as between the main pages. */
export function slideOf(from: Place | undefined, to: Place): string[] | false {
  if (!from || pagePath(from.pathname) === pagePath(to.pathname)) return false;
  if (!isInnerPage(from.pathname) && !isInnerPage(to.pathname)) return false;
  return (to.state.__TSR_index ?? 0) < (from.state.__TSR_index ?? 0) || isMainPage(to.pathname)
    ? ["back"]
    : ["forward"];
}
