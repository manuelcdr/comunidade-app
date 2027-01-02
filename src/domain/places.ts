/** Where each resource with a screen of its own is found: bottom menu or Comunidade. */
import { inEntryTeam, type RuleContext } from "@/domain/permissions";
import type { CommunitySettings, PlaceKey } from "@/domain/types";

/** In the order they appear in Comunidade. */
export const placeKeys: PlaceKey[] = ["events", "birthdays", "links", "welcome"];

/** With Comunidade and the profile, five items: as many as fit in a small telephone. */
export const MENU_LIMIT = 3;

type Settings = Pick<CommunitySettings, "menu" | "modules" | "links">;

/** The welcome is only for the team that takes care of it. */
export const isForEveryone = (key: PlaceKey) => key !== "welcome";

/** The first of the menu opens the app, so it is always something everyone sees, if there is any. */
function arrange(menu: PlaceKey[], available: (key: PlaceKey) => boolean): PlaceKey[] {
  const kept = [...new Set(menu)].filter(available);
  const first =
    kept.find(isForEveryone) ?? placeKeys.find((key) => isForEveryone(key) && available(key));
  const rest = kept.filter((key) => key !== first);
  return (first ? [first, ...rest] : rest).slice(0, MENU_LIMIT);
}

/** The menu as the community set it up. What is turned off leaves it, and returns when turned on. */
export const menuOf = (s: Settings) => arrange(s.menu, (key) => s.modules[key]);

const isEmpty = (s: Settings, key: PlaceKey) => key === "links" && !s.links.length;

/** Whether there is something there for this person, even if only to set it up. */
export const canOpenPlace = (s: Settings, ctx: RuleContext, key: PlaceKey): boolean => {
  if (key === "welcome") return inEntryTeam(ctx);
  return s.modules[key] && (!isEmpty(s, key) || ctx.mine.has("manage_community"));
};

/** What this person finds in the menu and, without repeating, in Comunidade. */
export function placesFor(s: Settings, ctx: RuleContext) {
  const open = (key: PlaceKey) => canOpenPlace(s, ctx, key);
  // Waiting for its first link, it is a card in Comunidade of whoever may add it.
  const menu = arrange(menuOf(s), (key) => open(key) && !isEmpty(s, key));
  const first = menu[0];
  return {
    menu,
    /** What the app opens with; without it, Comunidade. */
    home: first && isForEveryone(first) ? first : null,
    inCommunity: placeKeys.filter((key) => open(key) && !menu.includes(key)),
  };
}

/* ---------- Setting it up ---------- */

export function addToMenu(s: Settings, key: PlaceKey): PlaceKey[] {
  const menu = menuOf(s);
  return menu.length < MENU_LIMIT && !menu.includes(key) ? [...menu, key] : menu;
}

/** Something everyone sees has to stay. */
export const canLeaveMenu = (s: Settings, key: PlaceKey) =>
  !isForEveryone(key) || menuOf(s).filter(isForEveryone).length > 1;

export const removeFromMenu = (s: Settings, key: PlaceKey): PlaceKey[] =>
  canLeaveMenu(s, key)
    ? menuOf({ ...s, menu: menuOf(s).filter((other) => other !== key) })
    : menuOf(s);

/** What only a team sees cannot become the first one. */
export function canMoveUp(s: Settings, key: PlaceKey) {
  const index = menuOf(s).indexOf(key);
  return index > 1 || (index === 1 && isForEveryone(key));
}

export function moveUp(s: Settings, key: PlaceKey): PlaceKey[] {
  const menu = menuOf(s);
  if (!canMoveUp(s, key)) return menu;
  const index = menu.indexOf(key);
  return menu.map((other, i) => (i === index - 1 ? key : i === index ? menu[index - 1]! : other));
}
