import type { ReactNode } from "react";
import { ArrowUp, Minus, Plus, type LucideIcon } from "lucide-react";
import {
  MENU_LIMIT,
  addToMenu,
  canLeaveMenu,
  canMoveUp,
  isForEveryone,
  menuOf,
  moveUp,
  placeKeys,
  removeFromMenu,
} from "@/domain/places";
import type { PlaceKey } from "@/domain/types";
import { Button } from "@/components/ui/button";
import type { SettingsTabProps } from "@/features/community/settings/CommunitySettingsPage";
import { places } from "@/features/places/places";
import { MenuBar } from "@/features/shell/MenuBar";
import { menuEntries } from "@/features/shell/menu-entries";
import { useApp } from "@/store/hooks";

/** What goes in the bottom menu and in which order. The result is seen at once. */
export function MenuFields({ value: s, onChange }: SettingsTabProps) {
  const app = { ...useApp(), settings: s };
  const menu = menuOf(s);
  const others = placeKeys.filter((key) => s.modules[key] && !menu.includes(key));
  const full = menu.length >= MENU_LIMIT;
  const title = (key: PlaceKey) => places[key].title(app);
  const set = (next: PlaceKey[]) => onChange({ menu: next });

  const row = (key: PlaceKey, index: number) => {
    const { icon: Icon } = places[key];
    const inMenu = index >= 0;
    const note = [
      index === 0 && "Abre o app",
      !isForEveryone(key) && "Só a equipe vê",
      key === "links" && !s.links.length && "Aparece quando houver um link",
    ].filter(Boolean);
    return (
      <li
        key={key}
        className="flex min-h-14 items-center gap-3 border-t border-border/70 py-1 pl-3 pr-1 first:border-0"
      >
        <Icon aria-hidden className="h-5 w-5 shrink-0 text-primary" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-bold">{title(key)}</span>
          {note.length > 0 && (
            <span className="block text-xs text-muted-foreground">{note.join(" · ")}</span>
          )}
        </span>
        {inMenu && canMoveUp(s, key) && (
          <Action
            icon={ArrowUp}
            label={`Passar ${title(key)} para antes`}
            onClick={() => set(moveUp(s, key))}
          />
        )}
        {inMenu ? (
          <Action
            icon={Minus}
            label={`Tirar ${title(key)} do menu`}
            disabled={!canLeaveMenu(s, key)}
            onClick={() => set(removeFromMenu(s, key))}
          />
        ) : (
          <Action
            icon={Plus}
            label={`Pôr ${title(key)} no menu`}
            disabled={full}
            onClick={() => set(addToMenu(s, key))}
          />
        )}
      </li>
    );
  };

  return (
    <section aria-labelledby="menu-title" className="space-y-3">
      <div>
        <h2 id="menu-title" className="font-display text-lg font-semibold">
          Menu de baixo
        </h2>
        <p className="text-sm text-muted-foreground">
          O primeiro abre o app. Comunidade fica sempre.
        </p>
      </div>
      {menu.length > 0 && (
        <>
          {/* As wide as the screen, so that it fits here exactly what fits there. */}
          <div aria-hidden className="-mx-5 flex justify-center bg-secondary px-1 py-4">
            <MenuBar items={menuEntries(app, menu, menu[0])}>
              {({ key }, className, content) => (
                <span key={key} className={className}>
                  {content}
                </span>
              )}
            </MenuBar>
          </div>
          <List title="No menu" aside={`${menu.length} de ${MENU_LIMIT}`}>
            {menu.map(row)}
          </List>
        </>
      )}
      {others.length > 0 && (
        <List title="Na tela Comunidade" aside={full && "Para pôr outro no menu, tire um"}>
          {others.map((key) => row(key, -1))}
        </List>
      )}
    </section>
  );
}

function List({
  title,
  aside,
  children,
}: {
  title: string;
  aside: string | false;
  children: ReactNode;
}) {
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 pb-1.5">
        <h3 className="text-sm font-bold">{title}</h3>
        {aside && <span className="text-xs text-muted-foreground">{aside}</span>}
      </div>
      <ul className="rounded-2xl border border-border bg-card">{children}</ul>
    </div>
  );
}

function Action({
  icon: Icon,
  label,
  disabled = false,
  onClick,
}: {
  icon: LucideIcon;
  label: string;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={label}
      disabled={disabled}
      className="h-11 w-10 shrink-0 rounded-full text-primary hover:text-primary"
      onClick={onClick}
    >
      <Icon aria-hidden className="h-5 w-5" />
    </Button>
  );
}
