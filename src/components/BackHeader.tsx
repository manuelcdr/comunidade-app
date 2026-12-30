import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Top of the pages outside the main menu, with the way back to the agenda. */
export function BackHeader({ wide, children }: { wide?: boolean; children: ReactNode }) {
  return (
    <header className="sticky top-0 z-20 border-b border-border/70 bg-background/90 backdrop-blur">
      <div
        className={cn("mx-auto flex items-center gap-3 px-4 py-3", wide ? "max-w-4xl" : "max-w-xl")}
      >
        <Button asChild variant="ghost" size="icon" className="h-11 w-11 shrink-0 rounded-full">
          <Link to="/" aria-label="Voltar para a agenda">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        {children}
      </div>
    </header>
  );
}
