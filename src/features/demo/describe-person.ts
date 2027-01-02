import { isGeneralAdmin } from "@/domain/access";
import { hasNewcomers } from "@/domain/newcomers";
import type { RuleContext } from "@/domain/permissions";
import { newcomerWords } from "@/domain/terms";
import { capitalize, listText } from "@/domain/text";
import { COMMUNITY, type Person, type TermChoice } from "@/domain/types";

/** Plain-language summary of what a person is in the community, to choose whom to see the app as. */
export function describePerson(ctx: RuleContext, person: Person, newcomerTerm: TermChoice): string {
  if (isGeneralAdmin(ctx.groups, person.personId)) return "Administração geral";
  const own = Object.values(ctx.groups).filter(
    (g) => g.id !== COMMUNITY && !g.archived && g.admins.includes(person.personId),
  );
  const teams = Object.values(ctx.groups).filter(
    (g) => !g.archived && g.accesses.length && g.members.includes(person.personId),
  );
  const parts = [
    own.length && `Administra ${listText(own.map((g) => g.name))}`,
    teams.length && `Tem os acessos de ${listText(teams.map((g) => g.name))}`,
  ].filter(Boolean);
  if (parts.length) return parts.join(" · ");
  return person.newcomer && hasNewcomers(ctx.modules)
    ? `${capitalize(newcomerWords(newcomerTerm).one)}, só participa`
    : "Só participa";
}
