import { dayOf } from "@/domain/dates";
import { everyoneOf } from "@/domain/people";
import { createContext, type RuleContext } from "@/domain/permissions";
import type { CommunityData } from "@/domain/types";
import { createExample } from "@/example";

export interface AppState extends CommunityData {
  /** Who is using the app. Stands in for the login while there is none. */
  viewer: string;
  /** São Paulo day the example dates are relative to. */
  day: string;
  /** Moment used by every rule; refreshed while the app is open. */
  now: Date;
  /** False on the server and until the browser copy is read. */
  ready: boolean;
}

export const freshState = (now: Date): AppState => ({
  ...createExample(now),
  viewer: "mariana",
  day: dayOf(now),
  now,
  ready: true,
});

export const contextOf = (s: AppState): RuleContext =>
  createContext({
    groups: s.groups,
    everyone: everyoneOf(s.people),
    viewer: s.viewer,
    modules: s.settings.modules,
    now: s.now,
  });
