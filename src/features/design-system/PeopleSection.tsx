import { useState } from "react";
import { toContact } from "@/domain/people";
import { Section, Spec } from "@/features/design-system/Spec";
import { OrganizerSelector } from "@/features/events/form/OrganizerSelector";
import { PersonAvatar } from "@/features/people/PersonAvatar";
import { ProfilePhoto } from "@/features/people/ProfilePhoto";
import { useApp } from "@/store/hooks";
import { ui } from "@/store/ui-store";

/** How a person appears in lists, profiles and forms. */
export function PeopleSection() {
  const { people } = useApp();
  const withPhoto = people.find((p) => p.photo) ?? people[0]!;
  const noPhoto = people.find((p) => !p.photo) ?? people[0]!;
  const [organizers, setOrganizers] = useState(() => [withPhoto, noPhoto].map(toContact));
  return (
    <Section id="pessoas" title="Pessoas">
      <Spec
        name="Avatar de lista"
        code="PersonAvatar"
        use="Listas, chips e cabeçalho. Toque abre o perfil."
        rule="Redondo, 40px; sem foto mostra iniciais em fundo areia. O nome fica sempre ao lado: a foto sozinha não identifica ninguém."
      >
        <div className="flex items-center gap-3">
          {[withPhoto, noPhoto].map((p) => (
            <button
              key={p.personId}
              type="button"
              onClick={() => ui.openPerson({ personId: p.personId })}
              aria-label={`Ver perfil de ${p.name}`}
              className="tap-target rounded-full"
            >
              <PersonAvatar person={p} />
            </button>
          ))}
        </div>
      </Spec>
      <Spec
        name="Foto do perfil"
        code="ProfilePhoto"
        use="Dentro da gaveta de perfil, para reconhecer a pessoa."
        rule="Quadrada, Canto L, 176px, sem distorção."
      >
        <div className="flex flex-wrap gap-3">
          <div>
            <ProfilePhoto name={withPhoto.name} photo={withPhoto.photo} />
          </div>
          <div>
            <ProfilePhoto name={noPhoto.name} />
          </div>
        </div>
      </Spec>
      <Spec
        name="Chip de organizador"
        code="OrganizerSelector"
        use="Organizadores selecionados no formulário."
        rule="Compacto, quebra em linhas; “×” com área de toque confortável."
      >
        <OrganizerSelector
          selected={organizers}
          defaults={[toContact(withPhoto)]}
          personalized
          suggestionLabel="Usar os sugeridos"
          onOpenPicker={() => setOrganizers([withPhoto, noPhoto].map(toContact))}
          onChange={setOrganizers}
        />
      </Spec>
    </Section>
  );
}
