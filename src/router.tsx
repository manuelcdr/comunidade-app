import { createRouter } from "@tanstack/react-router";
import { entryStep } from "@/lib/entry-step";
import { pagePath } from "@/lib/utils";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  const router = createRouter({
    routeTree,
    // Forms in steps take care of their own scroll: restoring the old one would undo it.
    scrollRestoration: ({ location }) => !entryStep(location.search).passo,
    getScrollRestorationKey: (location) => pagePath(location.pathname),
    defaultPreloadStaleTime: 0,
  });

  return router;
};
