import { useRightAddress } from "@/features/places/use-right-address";

/** For the addresses that open a sheet and have nothing of their own to show. */
export function RightAddress() {
  useRightAddress();
  return null;
}
