import { createRouter } from "@tanstack/react-router";
import { pagePath } from "@/lib/utils";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  const router = createRouter({
    routeTree,
    scrollRestoration: true,
    getScrollRestorationKey: (location) => pagePath(location.pathname),
    defaultPreloadStaleTime: 0,
  });

  return router;
};
