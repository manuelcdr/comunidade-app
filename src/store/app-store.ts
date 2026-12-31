/**
 * The single source of truth of the screens. Read it with the hooks of `store/hooks.ts` and change
 * it only through `store/actions`, which is where the database will come in.
 */
import { eraseExpired } from "@/domain/entry";
import { normalizeRoles } from "@/domain/groups";
import { graduate } from "@/domain/newcomers";
import { everyoneOf } from "@/domain/people";
import { COMMUNITY } from "@/domain/types";
import { readCopy, writeCopy } from "@/store/browser-copy";
import { freshState, type AppState } from "@/store/state";

/** Same text on the server and on the first render of the browser; `ready` hides what is personal. */
const serverState: AppState = { ...freshState(new Date("2026-01-15T15:00:00Z")), ready: false };

let state = serverState;
let warnFull: () => void = () => {};
const listeners = new Set<() => void>();

function publish(next: AppState) {
  state = next;
  listeners.forEach((listener) => listener());
}

/**
 * What must be true whatever changed: newcomers who already took part stop being ones, old answers
 * go away, and the person in use exists (otherwise the general administration takes over).
 */
function settle(next: AppState): AppState {
  const people = graduate(next, next.now);
  const requests = eraseExpired(next.requests, next.entrySetup, next.now);
  const everyone = everyoneOf(people);
  const groups = normalizeRoles(next.groups, everyone);
  const viewer = everyone.includes(next.viewer)
    ? next.viewer
    : (groups[COMMUNITY]?.admins[0] ?? everyone[0] ?? next.viewer);
  return { ...next, people, requests, groups, viewer };
}

function save(next: AppState) {
  const settled = settle(next);
  if (!writeCopy(settled)) warnFull();
  publish(settled);
}

export const appStore = {
  get: () => state,
  getServer: () => serverState,

  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },

  /** Reads the browser copy once the page is on screen and keeps `now` true. */
  start(whenFull: () => void) {
    warnFull = whenFull;
    const now = new Date();
    publish(settle(readCopy(now) ?? freshState(now)));

    const tick = () => publish({ ...state, now: new Date() });
    const timer = setInterval(tick, 30_000);
    const onVisible = () => document.visibilityState === "visible" && tick();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  },

  /** Everything given in one call is saved together. */
  set(change: (current: AppState, now: Date) => Partial<AppState>) {
    const now = new Date();
    save({ ...state, ...change(state, now), now });
  },
};
