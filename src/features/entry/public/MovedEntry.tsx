import { Navigate } from "@tanstack/react-router";
import type { WayId } from "@/domain/types";

/** Keeps the old links working. */
export const MovedEntry = ({ id }: { id: WayId }) => (
  <Navigate to="/entrar/$forma" params={{ forma: id }} replace />
);
