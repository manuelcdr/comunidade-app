import { createRouter } from "@tanstack/react-router";
import { entryStep } from "@/lib/entry-step";
import { takeBrowserSlide } from "@/lib/browser-slide";
import { basePage, isInnerPage, slideOf } from "@/lib/page-path";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  const router = createRouter({
    routeTree,
    // Forms in steps take care of their own scroll: restoring the old one would undo it.
    scrollRestoration: ({ location }) => !entryStep(location.search).passo,
    // A main page is always where it was left, also under a sheet; an inner one only when going
    // back to it.
    getScrollRestorationKey: ({ pathname, state, href }) =>
      isInnerPage(pathname) ? (state.__TSR_key ?? href) : basePage(pathname),
    defaultViewTransition: {
      types: ({ fromLocation, toLocation }) =>
        !takeBrowserSlide() && slideOf(fromLocation, toLocation),
    },
    defaultPreloadStaleTime: 0,
  });

  return router;
};
