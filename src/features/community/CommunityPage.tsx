import { LoadingCards } from "@/components/LoadingCards";
import { CommunityHeading } from "@/features/community/CommunityHeading";
import { GroupList } from "@/features/community/GroupList";
import { ShortcutTile } from "@/features/community/ShortcutTile";
import { ViewingAs } from "@/features/demo/ViewingAs";
import { CompleteProfile } from "@/features/people/CompleteProfile";
import { places } from "@/features/places/places";
import { usePlaces } from "@/features/places/use-places";
import { placePath } from "@/lib/page-path";
import { useApp, useRules } from "@/store/hooks";

/** Main page that is always in the menu: what is not in the menu and the groups, by how often they are used. */
export function CommunityPage() {
  const app = useApp();
  const ctx = useRules();
  const { inCommunity, home } = usePlaces();

  return (
    <main className="mx-auto w-full max-w-xl px-4 pb-36 pt-4">
      <CommunityHeading />
      {!app.ready ? (
        <LoadingCards
          label="Carregando a comunidade"
          count={4}
          className="space-y-3"
          cardClassName="h-[4.5rem]"
        />
      ) : (
        <>
          {!home && <CompleteProfile />}
          {inCommunity.length > 0 && (
            <div className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2">
              {inCommunity.map((key) => (
                <ShortcutTile
                  key={key}
                  icon={places[key].icon}
                  title={places[key].title(app)}
                  detail={places[key].detail(app, ctx)}
                  waiting={places[key].waiting?.(app) ?? 0}
                  to={placePath(key, false)}
                />
              ))}
            </div>
          )}

          <GroupList />

          <ViewingAs />
        </>
      )}
    </main>
  );
}
