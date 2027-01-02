import { createFileRoute, Outlet } from "@tanstack/react-router";
import { CommunityArea } from "@/features/community/CommunityArea";

/** Comunidade and everything that opens from it. */
export const Route = createFileRoute("/comunidade")({
  component: () => (
    <CommunityArea>
      <Outlet />
    </CommunityArea>
  ),
});
