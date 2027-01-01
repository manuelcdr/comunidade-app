import { dayOf } from "@/domain/dates";
import type { EntryRequest } from "@/domain/types";
import { fieldInput, fieldLabel } from "@/components/field-styles";
import { Input } from "@/components/ui/input";
import { PhoneField } from "@/features/people/PhoneField";
import { PhotoField } from "@/features/people/PhotoField";
import { SharingFields } from "@/features/people/SharingFields";
import { useApp } from "@/store/hooks";

type Contact = Pick<EntryRequest, "name" | "phone" | "whatsapp" | "profile">;

/** Fixed questions. Whoever already takes part also fills in the own profile. */
export function ContactStep({
  value,
  onChange,
}: {
  value: Contact;
  onChange: (patch: Partial<Contact>) => void;
}) {
  const { now, settings } = useApp();
  const { profile } = value;
  return (
    <>
      <label className={fieldLabel}>
        Nome completo *
        <Input
          value={value.name}
          maxLength={80}
          autoComplete="name"
          onChange={(e) => onChange({ name: e.target.value })}
          className={fieldInput}
        />
      </label>
      {profile && (
        <label className={fieldLabel}>
          Como gosta de ser chamado(a){" "}
          <span className="font-normal text-muted-foreground">(opcional)</span>
          <Input
            value={profile.nickname ?? ""}
            maxLength={40}
            autoComplete="nickname"
            onChange={(e) =>
              onChange({ profile: { ...profile, nickname: e.target.value || undefined } })
            }
            className={fieldInput}
          />
        </label>
      )}
      <PhoneField own phone={value.phone} whatsapp={value.whatsapp} onChange={onChange} />
      {profile && (
        <>
          {settings.modules.birthdays && (
            <label className={fieldLabel}>
              Aniversário <span className="font-normal text-muted-foreground">(opcional)</span>
              <Input
                type="date"
                max={dayOf(now)}
                value={profile.birthday ?? ""}
                onChange={(e) =>
                  onChange({ profile: { ...profile, birthday: e.target.value || undefined } })
                }
                className={fieldInput}
              />
            </label>
          )}
          <PhotoField
            name={value.name}
            photo={profile.photo}
            onChange={(photo) => onChange({ profile: { ...profile, photo } })}
          />
          <SharingFields
            value={profile.privacy}
            whatsapp={value.whatsapp}
            onChange={(privacy) => onChange({ profile: { ...profile, privacy } })}
          />
        </>
      )}
    </>
  );
}
