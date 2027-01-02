/** Every answer to "may this person…?". Screens ask here and never decide by themselves. */
import { accessesOf, controlsAccesses, isGeneralAdmin } from "@/domain/access";
import { confirmationOf, mainGroup } from "@/domain/events";
import { wayOf } from "@/domain/entry-ways";
import { effectiveMembers, findGroups } from "@/domain/groups";
import { receivesPeople, takesCare } from "@/domain/stays";
import {
  COMMUNITY,
  type AccessKey,
  type CommunityEvent,
  type EntryRequest,
  type EntrySetup,
  type EventControls,
  type GroupId,
  type GroupMap,
  type GroupState,
  type ModuleKey,
  type Talk,
} from "@/domain/types";

/** The situation in which a question is asked: who, when and in which community. */
export interface RuleContext {
  groups: GroupMap;
  /** Ids of active people. */
  everyone: string[];
  viewer: string;
  mine: Set<AccessKey>;
  modules: Record<ModuleKey, boolean>;
  now: Date;
}

export function createContext(input: Omit<RuleContext, "mine">): RuleContext {
  return { ...input, mine: accessesOf(input.groups, input.viewer, input.everyone) };
}

/* ---------- Groups ---------- */

export function groupPermissions(all: GroupMap, id: GroupId, viewer: string, everyone: string[]) {
  const group = all[id]!;
  const global = id === COMMUNITY;
  const mine = accessesOf(all, viewer, everyone);
  const general = isGeneralAdmin(all, viewer);
  const isMember = effectiveMembers(all, id, everyone).includes(viewer);
  const isAdmin = !global && group.admins.includes(viewer);
  const controller = controlsAccesses(all, id, viewer, everyone);
  const community = global && mine.has("manage_community");
  const manager = isAdmin || controller;
  const powered = group.accesses.length > 0;
  const live = !group.archived;
  const manual = group.mode === "open" || group.mode === "managed";
  // Whoever is a reference for the group knows who is in it, even when the others do not.
  const mate = isMember && (!group.hidesMembers || group.responsibles.includes(viewer));
  return {
    isMember,
    isAdmin,
    manager,
    canSee: live
      ? group.visibility === "public" || isMember || manager || mine.has("manage_groups")
      : mine.has("manage_groups"),
    viewParticipants: global ? mine.has("manage_people") : mate || manager,
    viewAdmins: global ? general : manager,
    viewResponsibles: true,
    // Including someone in a group with accesses gives power, so it follows the accesses rule.
    editParticipants: !global && group.mode !== "all" && (powered ? controller : manager),
    editResponsibles: manager || community,
    assignAdmins: global ? general : controller || (isAdmin && group.grants.assignAdmins),
    editProfile: manager || community,
    editControls: manager || community,
    editParticipation: !global && (controller || (isAdmin && group.grants.editAccess && !powered)),
    manageAccesses: controller,
    /** Something to change in "Gerenciar grupo". */
    canManage: live && (manager || community),
    /** Shield and list of accesses: only for whoever controls them. */
    seeAccesses: mine.has("manage_groups"),
    canJoin:
      live &&
      !global &&
      !powered &&
      group.mode === "open" &&
      group.visibility === "public" &&
      !isMember,
    canLeave: !global && manual && isMember,
    viewWhatsapp: Boolean(group.whatsapp) && (isMember || manager),
  };
}

export type GroupPermissions = ReturnType<typeof groupPermissions>;

export const permissionsFor = (ctx: RuleContext, id: GroupId) =>
  groupPermissions(ctx.groups, id, ctx.viewer, ctx.everyone);

/**
 * Groups this person may choose as the destination of a link or of the end of a stay. One with
 * accesses gives them to whoever enters, so only who could give them by hand may choose it.
 */
export const destinations = (ctx: RuleContext): GroupState[] =>
  findGroups(ctx.groups, "").filter(
    (group) =>
      receivesPeople(group) &&
      (permissionsFor(ctx, group.id).editParticipants ||
        (!group.accesses.length && ctx.mine.has("manage_community"))),
  );

/** What this person finds in the list of groups: first the ones they take part in. */
export function groupsSeenBy(ctx: RuleContext, query = ""): GroupState[] {
  const seen = findGroups(ctx.groups, query)
    .map((group) => ({ group, ...permissionsFor(ctx, group.id) }))
    .filter((g) => g.canSee);
  return [...seen.filter((g) => g.isMember), ...seen.filter((g) => !g.isMember)].map(
    (g) => g.group,
  );
}

/* ---------- Events ---------- */

/** A resource turned off in the community stops counting, without touching what is saved. */
function activeControls(
  controls: EventControls,
  modules: Record<ModuleKey, boolean>,
): EventControls {
  return {
    ...controls,
    payment: controls.payment && modules.payments,
    guests: controls.guests && modules.guests,
  };
}

export function eventPermissions(e: CommunityEvent, ctx: RuleContext) {
  const { groups, everyone, viewer, mine, modules } = ctx;
  // Without the resource nobody sees or changes events, whatever the access.
  const on = modules.events;
  const belongs = e.audience.some((id) =>
    id === COMMUNITY
      ? everyone.includes(viewer)
      : effectiveMembers(groups, id, everyone).includes(viewer),
  );
  const main = groups[mainGroup(e)];
  const adminOfMain = Boolean(main && main.id !== COMMUNITY && main.admins.includes(viewer));
  const adminOfAny = e.audience.some(
    (id) => id !== COMMUNITY && groups[id]?.admins.includes(viewer),
  );
  const confirmed = Boolean(confirmationOf(e, viewer));
  const organizes = e.contacts.some((c) => c.personId === viewer);
  const canEdit = on && (mine.has("manage_events") || adminOfMain);
  const controls = activeControls(e.controls, modules);
  const canPresence = on && (canEdit || mine.has("manage_attendance"));
  const canPayment =
    on &&
    controls.payment &&
    e.contribution.kind !== "gratuito" &&
    (canEdit || mine.has("manage_payments"));
  const manages = canPresence || canPayment;
  return {
    visible: on && (belongs || confirmed || organizes || adminOfAny || mine.has("see_all_events")),
    /** Seeing an event is not the same as being invited to it. */
    canParticipate: belongs,
    canEdit,
    canPresence,
    canPayment,
    manages,
    showConfirmed: manages ? ("list" as const) : controls.showConfirmed,
    controls,
  };
}

/** People shown apart among who confirmed, because of a group they are in. */
export interface ApartGroup {
  group: GroupState;
  people: string[];
  /** Otherwise only how many they are. */
  seesNames: boolean;
}

/**
 * Groups that are shown apart in this event. In an event of a group that does not tell who takes part,
 * the list would tell, so the names are kept there too.
 */
export function apartGroups(e: CommunityEvent, ctx: RuleContext): ApartGroup[] {
  const { canPresence } = eventPermissions(e, ctx);
  return Object.values(ctx.groups).flatMap((group) => {
    if (group.id === COMMUNITY || group.archived) return [];
    const perms = permissionsFor(ctx, group.id);
    const seesNames =
      canPresence || perms.manager || (perms.isMember && group.responsibles.includes(ctx.viewer));
    const kept = group.hidesMembers && e.audience.includes(group.id) && !seesNames;
    if (!group.apart && !kept) return [];
    const people = effectiveMembers(ctx.groups, group.id, ctx.everyone).filter(
      (person) => person !== ctx.viewer && !takesCare(group, person),
    );
    return [{ group, people, seesNames }];
  });
}

/** Groups the viewer may create events for. */
export function audienceOptions(ctx: RuleContext): GroupId[] {
  if (!ctx.modules.events) return [];
  return Object.values(ctx.groups)
    .filter(
      (g) =>
        !g.archived &&
        (ctx.mine.has("manage_events") || (g.id !== COMMUNITY && g.admins.includes(ctx.viewer))),
    )
    .map((g) => g.id);
}

export const managesTemplates = (ctx: RuleContext) =>
  ctx.modules.events && ctx.mine.has("manage_templates");

/* ---------- People ---------- */

/**
 * Registration data of someone with more power is out of reach: the telephone will be the login,
 * so changing it would be a way of taking over the account.
 */
export const canEditPerson = (all: GroupMap, viewer: string, target: string, everyone: string[]) =>
  accessesOf(all, viewer, everyone).has("manage_people") &&
  !hasMorePower(all, target, viewer, everyone);

function hasMorePower(all: GroupMap, person: string, than: string, everyone: string[]) {
  if (isGeneralAdmin(all, person)) return !isGeneralAdmin(all, than);
  const theirs = accessesOf(all, than, everyone);
  return [...accessesOf(all, person, everyone)].some((key) => !theirs.has(key));
}

/* ---------- Ways in ---------- */

/** One team receives everyone, whatever the way in. */
export const inEntryTeam = (ctx: RuleContext) =>
  ctx.modules.welcome && ctx.mine.has("manage_welcome");

/** Whoever may lead a talk. */
export const welcomeTeam = (ctx: RuleContext) =>
  ctx.everyone.filter((id) => accessesOf(ctx.groups, id, ctx.everyone).has("manage_welcome"));

export function requestPermissions(
  request: EntryRequest,
  ctx: RuleContext,
  setup: EntrySetup,
  talks: Talk[],
) {
  const team = inEntryTeam(ctx);
  const talk = talks.find((t) => t.id === request.talkId);
  // Without someone to lead the talk, any of the team takes over.
  const led = Boolean(talk && welcomeTeam(ctx).includes(talk.leaderId));
  const leads = !led || (talk && talk.leaderId === ctx.viewer);
  const decides = team && (Boolean(leads) || isGeneralAdmin(ctx.groups, ctx.viewer));
  const way = wayOf(setup, request.way);
  const all = team && (!way?.talk || way.answersFor === "team" || decides);
  return {
    team,
    /** Whoever led the talk decides, and so does the general administration. */
    decides,
    /** Whoever takes care of registrations sees only what is not reserved. */
    answers: all ? ("all" as const) : ctx.mine.has("manage_people") ? ("open" as const) : null,
    notes: all,
  };
}

/** Joining a request to someone with more power would hand over that account. */
export const canJoinTo = (ctx: RuleContext, person: string) =>
  !hasMorePower(ctx.groups, person, ctx.viewer, ctx.everyone);
