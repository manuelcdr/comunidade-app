import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** What is missing or went wrong, read aloud as soon as it appears. */
export function ErrorText({ children, className }: { children: ReactNode; className?: string }) {
  if (!children) return null;
  return (
    <p role="alert" className={cn("text-sm font-semibold text-destructive", className)}>
      {children}
    </p>
  );
}
