import type { CommunityAbout } from "@/domain/settings";
import { nameOf } from "@/domain/people";
import { listText } from "@/domain/text";
import { fieldInput, fieldLabel } from "@/components/field-styles";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { SettingsTabProps } from "@/features/community/settings/CommunitySettingsSheet";
import { LinksFields } from "@/features/community/settings/LinksFields";
import { useApp } from "@/store/hooks";

/** What appears in "Sobre a comunidade" and in "Links úteis". */
export function ContactTab({
  about,
  onAbout,
  onPickResponsibles,
  ...props
}: SettingsTabProps & {
  about: CommunityAbout;
  onAbout: (patch: Partial<CommunityAbout>) => void;
  onPickResponsibles: () => void;
}) {
  const { people } = useApp();
  const { responsibles } = about;
  return (
    <>
      <label className={fieldLabel}>
        Apresentação <span className="font-normal text-muted-foreground">(opcional)</span>
        <Textarea
          value={about.description}
          maxLength={300}
          rows={3}
          onChange={(e) => onAbout({ description: e.target.value })}
          className="mt-1.5 rounded-xl bg-card text-base font-normal md:text-base"
        />
      </label>
      <div>
        <span className={fieldLabel}>Responsáveis</span>
        <p className="mt-1 text-sm text-muted-foreground">
          {responsibles.length
            ? listText(responsibles.map((id) => nameOf(people, id)))
            : "Ninguém ainda. São as pessoas a procurar em caso de dúvida."}
        </p>
        <Button
          type="button"
          variant="secondary"
          className="mt-2 h-11 w-full rounded-xl font-bold"
          onClick={onPickResponsibles}
        >
          Escolher responsáveis
        </Button>
      </div>
      <label className={fieldLabel}>
        Grupo de WhatsApp da comunidade{" "}
        <span className="font-normal text-muted-foreground">(opcional)</span>
        <Input
          value={about.whatsapp}
          inputMode="url"
          placeholder="https://chat.whatsapp.com/…"
          onChange={(e) => onAbout({ whatsapp: e.target.value })}
          className={fieldInput}
        />
      </label>
      <section>
        <h3 className="mb-2 font-display text-lg font-semibold">Links úteis</h3>
        <LinksFields {...props} />
      </section>
    </>
  );
}
