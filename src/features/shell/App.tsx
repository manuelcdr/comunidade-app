import { useEffect } from "react";
import { Outlet, useBlocker, useHydrated, useRouterState } from "@tanstack/react-router";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import { PersonaSheet } from "@/features/demo/PersonaSheet";
import { Agenda } from "@/features/events/Agenda";
import { MyProfileSheet } from "@/features/people/MyProfileSheet";
import { PersonProfileSheet } from "@/features/people/PersonProfileSheet";
import { AppHeader } from "@/features/shell/AppHeader";
import { BottomNav } from "@/features/shell/BottomNav";
import { overlays } from "@/lib/overlays";
import { isMainPage, pagePath, sheetOf } from "@/lib/page-path";
import { applyTheme } from "@/lib/theme";
import { watchTyping } from "@/lib/typing";
import { startStore } from "@/store/actions/start";
import { useApp } from "@/store/hooks";
import { useUi } from "@/store/ui-store";

/** What surrounds every page: header, menu, and the sheets that open from anywhere. */
export function App() {
  const pathname = useRouterState({ select: (state) => pagePath(state.location.pathname) });
  // The sheet that grew into this page waits behind it.
  const grewFrom = useRouterState({ select: (state) => state.location.state.grewFrom });
  // The address of a group is only known in the browser: see "spa" in vite.config.ts.
  const hydrated = useHydrated();
  const isAppPage = isMainPage(pathname) || (hydrated && sheetOf(pathname) !== null);
  const { ready, settings } = useApp();
  const { themePreview } = useUi();
  const theme = themePreview ?? settings.theme;

  useEffect(
    () =>
      startStore(() =>
        toast("Este aparelho está sem espaço: as últimas mudanças podem não ficar guardadas."),
      ),
    [],
  );
  // "Back" closes what is open over the page. Only then does it leave the page.
  useBlocker({
    shouldBlockFn: ({ action }) =>
      action !== "PUSH" && action !== "REPLACE" && overlays.closeLast(),
    enableBeforeUnload: false,
  });
  useEffect(watchTyping, []);
  useEffect(() => {
    if (ready) applyTheme(theme);
  }, [ready, theme]);

  return (
    <>
      {isAppPage && <AppHeader />}
      {/* Always mounted, so what is open in each card and the scroll survive navigation. */}
      <div hidden={pathname !== "/"}>
        <Agenda />
      </div>
      <Outlet />
      {isAppPage && <BottomNav />}
      {grewFrom !== "profile" && <MyProfileSheet />}
      {grewFrom !== "person" && <PersonProfileSheet />}
      <PersonaSheet />
      {/* Below the top of the page, so it never covers the arrow to go back. */}
      <Toaster position="top-center" offset={{ top: 76 }} mobileOffset={{ top: 76 }} />
    </>
  );
}
