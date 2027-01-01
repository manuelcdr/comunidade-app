import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Opens the WhatsApp group of a group or of the whole community. */
export function WhatsappGroupButton({ href }: { href: string | undefined }) {
  return (
    <Button
      asChild
      className="tap-target h-12 w-full rounded-xl bg-accent text-base font-bold text-accent-foreground hover:bg-accent/90"
    >
      <a href={href} target="_blank" rel="noreferrer">
        <MessageCircle className="h-5 w-5" aria-hidden />
        Abrir grupo no WhatsApp
      </a>
    </Button>
  );
}
