import { CircleUserRound, Users } from "lucide-react";
import { findPerson } from "@/domain/people";
import type { PlaceKey } from "@/domain/types";
import { PersonAvatar } from "@/features/people/PersonAvatar";
import { menuItem } from "@/features/places/places";
import type { MenuEntry } from "@/features/shell/MenuBar";
import type { AppState } from "@/store/state";

/** The chosen ones and the two that are always there. */
export function menuEntries(app: AppState, menu: PlaceKey[], active?: string): MenuEntry[] {
  const me = findPerson(app.people, app.viewer);
  return [
    ...menu.map((place) => {
      const { key, label, icon: Icon } = menuItem(place, app);
      return { key, label, icon: <Icon /> };
    }),
    { key: "community", label: "Comunidade", icon: <Users />, whole: true },
    {
      key: "profile",
      label: "Perfil",
      icon: me ? <PersonAvatar person={me} size="xs" /> : <CircleUserRound />,
      whole: true,
    },
  ].map((item) => ({ ...item, active: item.key === active }));
}
