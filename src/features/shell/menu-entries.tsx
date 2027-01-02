import { Users } from "lucide-react";
import type { PlaceKey } from "@/domain/types";
import { menuItem } from "@/features/places/places";
import type { MenuEntry } from "@/features/shell/MenuBar";
import type { AppState } from "@/store/state";

/** The chosen ones and Comunidade, which is always there. */
export function menuEntries(app: AppState, menu: PlaceKey[], active?: string): MenuEntry[] {
  return [
    ...menu.map((place) => {
      const { key, label, icon: Icon } = menuItem(place, app);
      return { key, label, icon: <Icon /> };
    }),
    { key: "community", label: "Comunidade", icon: <Users /> },
  ].map((item) => ({ ...item, active: item.key === active }));
}
