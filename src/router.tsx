import { createRouter } from "@tanstack/react-router";
import { entryStep } from "@/lib/entry-step";
import { takeBrowserSlide } from "@/lib/browser-slide";
import { isMainPage, pagePath, slideOf } from "@/lib/page-path";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  const router = createRouter({
    routeTree,
    // Forms in steps take care of their own scroll: restoring the old one would undo it.
    scrollRestoration: ({ location }) => !entryStep(location.search).passo,
    // A main page is always where it was left; an inner one only when going back to it.
    getScrollRestorationKey: ({ pathname, state, href }) =>
      isMainPage(pathname) ? pagePath(pathname) : (state.__TSR_key ?? href),
    defaultViewTransition: {
      types: ({ fromLocation, toLocation }) =>
        !takeBrowserSlide() && slideOf(fromLocation, toLocation),
    },
    defaultPreloadStaleTime: 0,
  });

  return router;
};
