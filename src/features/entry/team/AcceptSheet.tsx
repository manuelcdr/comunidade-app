import { useState } from "react";
import { toast } from "sonner";
import { longDayLabel, timeLabel } from "@/domain/dates";
import { matchesOf } from "@/domain/entry";
import { nameOf } from "@/domain/people";
import { canJoinTo, entryGroups } from "@/domain/permissions";
import { byName } from "@/domain/text";
import type { EntryRequest } from "@/domain/types";
import { FormSheet } from "@/components/FormSheet";
import { OptionCard } from "@/components/OptionCard";
import { requestActions } from "@/store/actions/entry";
import { useApp, useRules, useWords } from "@/store/hooks";

/** Last look before the person enters: repeated registration, groups and first event. */
export function AcceptSheet({ request, onClose }: { request: EntryRequest; onClose: () => void }) {
  const { people, events, now } = useApp();
  const ctx = useRules();
  const w = useWords();
  const { owner, alike } = matchesOf(people, request);
  const candidates = [...(owner ? [owner] : []), ...alike];
  const [joinTo, setJoinTo] = useState<string | undefined>(owner?.personId);
  const [asked, setAsked] = useState(!candidates.length || Boolean(owner));
  const [groups, setGroups] = useState<string[]>([]);
  const [error, setError] = useState("");
  const event = events.find((e) => e.id === request.eventId);
  const enters = event && event.status === "active" && event.date > now;
  const welcome = request.kind === "welcome";
  const first = request.name.split(" ")[0];
  const blocked = owner && !canJoinTo(ctx, owner.personId);
  return (
    <FormSheet
      eyebrow={request.name}
      title={welcome ? "Liberar a entrada" : "Aprovar o cadastro"}
      dirty={groups.length > 0}
      fresh
      valid={!blocked}
      submitLabel={welcome ? "Liberar" : "Aprovar"}
      error={
        blocked
          ? "Este telefone é de alguém com mais acessos que você. Peça à administração geral."
          : error
      }
      onClose={onClose}
      onSubmit={() => {
        if (!asked) return setError("Diga se é a mesma pessoa.");
        requestActions.accept(request.id, { joinTo, groups });
        toast(joinTo ? `Juntado ao cadastro de ${nameOf(people, joinTo)}` : `${first} entrou`);
        onClose();
      }}
    >
      {candidates.length > 0 && (
        <section className="space-y-2">
          <h3 className="font-display text-lg font-semibold">Já está na comunidade?</h3>
          <p className="text-sm text-muted-foreground">
            {owner
              ? "Este telefone já tem cadastro, então os dados entram nele."
              : "Há um cadastro com o mesmo nome e outro telefone."}
          </p>
          <div role="radiogroup" aria-label="Já está na comunidade?" className="space-y-2">
            {candidates
              .filter((p) => !owner || p === owner)
              .map((p) => (
                <OptionCard
                  key={p.personId}
                  on={joinTo === p.personId}
                  disabled={!canJoinTo(ctx, p.personId)}
                  title={`É a mesma pessoa: ${p.name}`}
                  help={
                    canJoinTo(ctx, p.personId)
                      ? `${p.phone}${p.phone === request.phone ? "" : ` passa a ser ${request.phone}`}${p.active ? "" : " · volta a ficar ativo"}`
                      : "Tem mais acessos que você: só a administração geral pode juntar."
                  }
                  onSelect={() => {
                    setError("");
                    setAsked(true);
                    setJoinTo(p.personId);
                  }}
                />
              ))}
            {!owner && (
              <OptionCard
                on={asked && !joinTo}
                title="É outra pessoa"
                help="Cria um cadastro novo."
                onSelect={() => {
                  setError("");
                  setAsked(true);
                  setJoinTo(undefined);
                }}
              />
            )}
          </div>
        </section>
      )}
      {welcome && (
        <p className="text-base">
          {enters ? (
            <>
              {first} entra na lista de <strong>{event.title}</strong>, {longDayLabel(event.date)},
              às {timeLabel(event.date)}.
            </>
          ) : (
            `${first} passa a fazer parte da comunidade, ainda sem ${w.one} marcad${w.o}.`
          )}{" "}
          Depois, a própria pessoa completa o cadastro.
        </p>
      )}
      <section>
        <h3 className="font-display text-lg font-semibold">
          Grupos <span className="font-sans text-sm font-normal">(opcional)</span>
        </h3>
        <div className="mt-2 space-y-2">
          {entryGroups(ctx)
            .sort(byName)
            .map((g) => (
              <OptionCard
                key={g.id}
                multiple
                on={groups.includes(g.id)}
                title={g.name}
                help={g.accesses.length ? "Dá acessos a quem participa" : undefined}
                onSelect={() =>
                  setGroups(
                    groups.includes(g.id) ? groups.filter((x) => x !== g.id) : [...groups, g.id],
                  )
                }
              />
            ))}
        </div>
      </section>
    </FormSheet>
  );
}
