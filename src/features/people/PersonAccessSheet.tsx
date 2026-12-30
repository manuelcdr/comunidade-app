import { accessSources, isGeneralAdmin } from "@/domain/access";
import { effectiveMembers } from "@/domain/groups";
import { findPerson } from "@/domain/people";
import { listText } from "@/domain/text";
import { COMMUNITY } from "@/domain/types";
import { ContentSheet } from "@/components/ContentSheet";
import { accessTexts } from "@/features/groups/access-texts";
import { GroupIcon } from "@/features/groups/GroupIcon";
import { useApp, useRules, useWords } from "@/store/hooks";

/** Read-only answer to "why can this person do that?": every access shows where it comes from. */
export function PersonAccessSheet({
  personId,
  onClose,
}: {
  personId: string;
  onClose: () => void;
}) {
  const { people, groups } = useApp();
  const { everyone } = useRules();
  const texts = accessTexts(useWords());
  const person = findPerson(people, personId);
  const general = isGeneralAdmin(groups, personId);
  const accesses = accessSources(groups, personId, everyone);
  const ties = Object.values(groups).flatMap((g) => {
    if (g.archived || g.id === COMMUNITY) return [];
    const roles = [
      effectiveMembers(groups, g.id, everyone).includes(personId) && "participa",
      g.admins.includes(personId) && "administra",
      g.responsibles.includes(personId) && "é responsável",
    ].filter((r): r is string => Boolean(r));
    return roles.length ? [{ group: g, roles }] : [];
  });
  return (
    <ContentSheet
      eyebrow={person?.name}
      title="Grupos e acessos"
      description="Os acessos vêm sempre dos grupos. Para mudar, inclua ou retire a pessoa do grupo."
      className="space-y-6"
      onClose={onClose}
    >
      <section>
        <h3 className="text-sm font-bold">Grupos</h3>
        {ties.length === 0 && (
          <p className="mt-1 text-sm text-muted-foreground">Ainda não está em nenhum grupo.</p>
        )}
        <ul className="mt-2 space-y-3">
          {ties.map(({ group, roles }) => (
            <li key={group.id} className="flex items-center gap-3">
              <GroupIcon group={group} shield={group.accesses.length > 0} />
              <span>
                <span className="block text-base font-bold leading-tight">{group.name}</span>
                <span className="block text-sm text-muted-foreground first-letter:uppercase">
                  {listText(roles)}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h3 className="text-sm font-bold">O que pode fazer na comunidade</h3>
        {general && (
          <p className="mt-1 text-sm text-foreground/80">
            Está na administração geral, então tem todos os acessos.
          </p>
        )}
        {!accesses.length && (
          <p className="mt-1 text-sm text-muted-foreground">
            Nenhum acesso especial: participa como todo mundo.
          </p>
        )}
        {!general && (
          <ul className="mt-2 space-y-3">
            {accesses.map(({ key, from }) => (
              <li key={key} className="text-sm">
                <span className="block font-bold first-letter:uppercase">{texts[key].verb}</span>
                <span className="text-muted-foreground">
                  Vem de {listText(from.map((id) => groups[id]?.name ?? ""))}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </ContentSheet>
  );
}
