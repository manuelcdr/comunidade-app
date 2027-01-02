import { MainLoading } from "@/features/places/PlaceGate";
import { useRightAddress } from "@/features/places/use-right-address";
import { useApp } from "@/store/hooks";

/** "/" only waits to know this community, and leads to the first of its menu. */
export function HomePage() {
  const { ready } = useApp();
  useRightAddress();
  return !ready && <MainLoading />;
}
