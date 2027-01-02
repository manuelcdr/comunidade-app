import { Settings } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Discreet gear beside something, leading to where it is set up. */
export function GearButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={label}
      className="h-11 w-11 shrink-0 rounded-full text-muted-foreground hover:text-foreground"
      onClick={onClick}
    >
      <Settings aria-hidden className="h-5 w-5" />
    </Button>
  );
}
