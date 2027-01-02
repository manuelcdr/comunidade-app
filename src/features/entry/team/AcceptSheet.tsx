import { useState } from "react";
import { toast } from "sonner";
import { longDayLabel, timeLabel } from "@/domain/dates";
import { matchesOf } from "@/domain/entry";
import { groupOfWay, wayOf } from "@/domain/entry-ways";
import { nameOf } from "@/domain/people";
import { canJoinTo } from "@/domain/permissions";
import type { EntryRequest } from "@/domain/types";
import { Confirm } from "@/components/Confirm";
import { FormSheet } from "@/components/FormSheet";
import { OptionCard } from "@/components/OptionCard";
import { PowerNotice } from "@/features/groups/DestinationField";
import { requestActions } from "@/store/actions/entry";
import { useApp, useRules, useWords } from "@/store/hooks";

/** Confirms the entry and, when the person seems to be registered already, asks whether it is them. */
export function AcceptSheet({ request, onClose }: { request: EntryRequest; onClose: () => void }) {
  const { people, events, now, groups, entrySetup } = useApp();
  const ctx = useRules();
  const w = useWords();
  const { owner, alike } = matchesOf(people, request);
  const candidates = [...(owner ? [owner] : []), ...alike];
  const [joinTo, setJoinTo] = useState<string | undefined>(owner?.personId);
  const [asked, setAsked] = useState(!candidates.length || Boolean(owner));
  const [error, setError] = useState("");
  const event = events.find((e) => e.id === request.eventId);
  const enters = event && event.status === "active" && event.date > now;
  const way = wayOf(entrySetup, request.way);
  const group = joinTo ? undefined : groupOfWay(groups, way);
  const talk = Boolean(way?.talk);
  const first = request.name.split(" ")[0];
  const blocked = owner && !canJoinTo(ctx, owner.personId);
  const title = talk ? "Liberar a entrada" : "Aprovar o cadastro";
  const action = talk ? "Liberar" : "Aprovar";
  const enter = () => {
    requestActions.accept(request.id, { joinTo });
    toast(joinTo ? `Juntado ao cadastro de ${nameOf(people, joinTo)}` : `${first} entrou`);
    onClose();
  };
  // Who is already in the community only has the event to gain.
  const outcome = (
    <>
      <p>
        {!joinTo && `${first} passa a fazer parte da comunidade`}
        {enters ? (
          <>
            {joinTo ? first : " e"} entra na lista de{" "}
            <strong className="text-foreground">{event.title}</strong>, {longDayLabel(event.date)},
            às {timeLabel(event.date)}.
          </>
        ) : (
          !joinTo && (way?.chooseEvent ? `, ainda sem ${w.one} marcad${w.o}.` : ".")
        )}
        {!request.profile && !joinTo && " Depois, a própria pessoa completa o cadastro."}
      </p>
      {group && (
        <p>
          Entra no grupo <strong className="text-foreground">{group.name}</strong>.
        </p>
      )}
      {group && <PowerNotice group={group} />}
    </>
  );
  if (!candidates.length)
    return (
      <Confirm
        open
        title={`${title}?`}
        body={outcome}
        action={action}
        onCancel={onClose}
        onConfirm={enter}
      />
    );
  return (
    <FormSheet
      eyebrow={request.name}
      title={title}
      dirty={false}
      fresh
      valid={!blocked}
      submitLabel={action}
      error={
        blocked
          ? "Este telefone é de alguém com mais acessos que você. Peça à administração geral."
          : error
      }
      onClose={onClose}
      onSubmit={() => {
        if (!asked) return setError("Diga se é a mesma pessoa.");
        enter();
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
      {asked && <div className="space-y-2 text-base">{outcome}</div>}
    </FormSheet>
  );
}
