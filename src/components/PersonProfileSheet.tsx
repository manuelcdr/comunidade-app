import { MessageCircle, Pencil, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdminMenu } from "@/components/AdminMenu";
import { useGroupStore } from "@/lib/group-store";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import luciaPhoto from "@/assets/participant-lucia.jpg";

export interface PersonProfile {
  name: string;
  initials: string;
  phone: string;
  role?: string;
  photo?: "lucia";
}

export function PersonProfileSheet({
  person,
  onOpenChange,
}: {
  person: PersonProfile | null;
  onOpenChange: (open: boolean) => void;
}) {
  const whatsappNumber = person?.phone.replace(/\D/g, "");
  const whatsappUrl = whatsappNumber ? `https://wa.me/55${whatsappNumber}` : undefined;

  const { communityAdmin } = useGroupStore();

  return (
    <Drawer open={person !== null} onOpenChange={onOpenChange}>
      <DrawerContent className="mx-auto max-w-xl">
        {communityAdmin && (
          <div className="absolute right-3 top-3">
            <AdminMenu
              label={`Gerenciar ${person?.name ?? "pessoa"}`}
              items={[
                { label: "Editar cadastro", icon: Pencil },
                { label: "Gerenciar permissões", icon: ShieldCheck },
              ]}
            />
          </div>
        )}
        <DrawerHeader className="items-center px-6 pb-2 pt-5 text-center sm:text-center">
          {person?.photo === "lucia" ? (
            <img
              src={luciaPhoto}
              alt={`Foto de ${person.name}`}
              width={512}
              height={512}
              className="mx-auto mb-3 h-44 w-44 rounded-2xl object-contain ring-4 ring-secondary"
            />
          ) : (
            <span
              aria-hidden
              className="mx-auto mb-3 grid h-44 w-44 place-items-center rounded-2xl bg-secondary font-display text-3xl font-semibold text-secondary-foreground ring-4 ring-card"
            >
              {person?.initials}
            </span>
          )}
          <DrawerTitle className="font-display text-2xl font-semibold leading-tight">
            {person?.name}
          </DrawerTitle>
          <DrawerDescription className="min-h-5 text-sm font-semibold">
            {person?.role ?? "Membro da comunidade"}
          </DrawerDescription>
        </DrawerHeader>
        <DrawerFooter className="px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4">
          <Button
            asChild
            className="tap-target h-12 w-full rounded-xl bg-accent text-base font-bold text-accent-foreground hover:bg-accent/90"
          >
            <a href={whatsappUrl} target="_blank" rel="noreferrer">
              <MessageCircle aria-hidden className="h-5 w-5" />
              Conversar no WhatsApp
            </a>
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
