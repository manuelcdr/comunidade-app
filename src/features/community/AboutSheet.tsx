import { COMMUNITY } from "@/domain/types";
import { ContentSheet } from "@/components/ContentSheet";
import { ResponsibleList } from "@/features/groups/ResponsibleList";
import { WhatsappGroupButton } from "@/features/groups/WhatsappGroupButton";
import { useApp } from "@/store/hooks";

/** What anyone may want to know about the community. It is changed in "Configurar a comunidade". */
export function AboutSheet({ onClose }: { onClose: () => void }) {
  const { settings, groups } = useApp();
  const { description, responsibles, whatsapp } = groups[COMMUNITY]!;
  return (
    <ContentSheet
      title={settings.name}
      description={description || "Sobre a comunidade"}
      hideDescription={!description}
      className="space-y-5"
      onClose={onClose}
    >
      <ResponsibleList title="Responsáveis" ids={responsibles} />
      {whatsapp && <WhatsappGroupButton href={whatsapp} />}
    </ContentSheet>
  );
}
