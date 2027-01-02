import { useEffect } from "react";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { usePlaces } from "@/features/places/use-places";
import { pagePath, rightAddress } from "@/lib/page-path";
import { useApp } from "@/store/hooks";

/**
 * Leads to where the resource is in this community, so that old links keep working when the menu
 * changes. Each screen calls it, instead of App.tsx, because leaving an address before its screen is
 * ready would break the page made on the server.
 */
export function useRightAddress() {
  const { ready } = useApp();
  const places = usePlaces();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (state) => pagePath(state.location.pathname) });
  const address = ready ? rightAddress(pathname, places) : pathname;
  useEffect(() => {
    if (address !== pathname) void navigate({ to: address, replace: true, viewTransition: false });
  }, [address, pathname, navigate]);
}
