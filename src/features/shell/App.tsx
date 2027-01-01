import { useEffect } from "react";
import { Outlet, useRouterState } from "@tanstack/react-router";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import { PersonaSheet } from "@/features/demo/PersonaSheet";
import { Agenda } from "@/features/events/Agenda";
import { MyProfileSheet } from "@/features/people/MyProfileSheet";
import { PersonProfileSheet } from "@/features/people/PersonProfileSheet";
import { AppHeader } from "@/features/shell/AppHeader";
import { BottomNav } from "@/features/shell/BottomNav";
import { applyTheme } from "@/lib/theme";
import { watchTyping } from "@/lib/typing";
import { pagePath } from "@/lib/utils";
import { startStore } from "@/store/actions/start";
import { useApp } from "@/store/hooks";
import { useUi } from "@/store/ui-store";

/** What surrounds every page: header, menu, and the sheets that open from anywhere. */
export function App() {
  const pathname = useRouterState({ select: (state) => pagePath(state.location.pathname) });
  const isAppPage = pathname === "/" || pathname === "/comunidade";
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
      <MyProfileSheet />
      <PersonProfileSheet />
      <PersonaSheet />
      <Toaster position="top-center" />
    </>
  );
}
