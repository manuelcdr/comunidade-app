import { useState, type ReactNode } from "react";
import { useRouterState } from "@tanstack/react-router";
import type { GroupId } from "@/domain/types";
import { CommunityPage } from "@/features/community/CommunityPage";
import { EveryoneSheet } from "@/features/community/EveryoneSheet";
import { LinksSheet } from "@/features/community/UsefulLinks";
import { GroupSheet } from "@/features/groups/GroupSheet";
import { BirthdaysSheet } from "@/features/people/BirthdaysSheet";
import { usePlaces } from "@/features/places/use-places";
import { basePage, sheetOf } from "@/lib/page-path";
import { useApp } from "@/store/hooks";
import { useUi } from "@/store/ui-store";

/**
 * Comunidade, the sheets that open over it and, in `children`, the pages that take its place. It
 * stays there under them, so that coming back finds everything as it was.
 */
export function CommunityArea({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const { ready } = useApp();
  const { inCommunity } = usePlaces();
  const { person } = useUi();
  const sheet = sheetOf(pathname);
  const inView = basePage(pathname) === "/comunidade";
  // Kept while the sheet slides away.
  const [group, setGroup] = useState<GroupId | null>(null);
  if (sheet?.name === "group" && sheet.id !== group) setGroup(sheet.id);
  // Never one sheet over another: the profile of someone takes the place of the one that led to it.
  const open = ready && !person ? sheet?.name : undefined;
  return (
    <>
      <div hidden={!inView}>
        <CommunityPage />
      </div>
      {inView && ready && (
        <>
          <EveryoneSheet open={open === "everyone"} />
          <BirthdaysSheet open={open === "birthdays" && inCommunity.includes("birthdays")} />
          <LinksSheet open={open === "links" && inCommunity.includes("links")} />
          <GroupSheet id={group} open={open === "group"} />
        </>
      )}
      {children}
    </>
  );
}
