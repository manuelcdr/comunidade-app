import { MessageCircle, Phone } from "lucide-react";
import { digits, whatsappUrl } from "@/domain/people";
import { Button } from "@/components/ui/button";

/** Talks to someone: by WhatsApp or, when the number does not have it, by calling. */
export function ContactButton({
  phone,
  whatsapp,
  label,
}: {
  phone: string;
  whatsapp: boolean;
  /** "Conversar no WhatsApp" or "Ligar" by default. */
  label?: string;
}) {
  const Icon = whatsapp ? MessageCircle : Phone;
  return (
    <Button
      asChild
      className="tap-target h-12 w-full rounded-xl bg-accent text-base font-bold text-accent-foreground hover:bg-accent/90"
    >
      <a
        href={whatsapp ? whatsappUrl(phone) : `tel:+55${digits(phone)}`}
        {...(whatsapp && { target: "_blank", rel: "noreferrer" })}
      >
        <Icon aria-hidden className="h-5 w-5" />
        {label ?? (whatsapp ? "Conversar no WhatsApp" : "Ligar")}
      </a>
    </Button>
  );
}
