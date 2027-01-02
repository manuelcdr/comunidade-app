import { useState } from "react";
import { toast } from "sonner";
import { DAY_MS, dayOf, fromSpParts, spParts } from "@/domain/dates";
import { isWaiting, talkPeople, usesTalks } from "@/domain/entry";
import { currentWays } from "@/domain/entry-ways";
import { newId } from "@/domain/ids";
import { nameOf } from "@/domain/people";
import { inEntryTeam, welcomeTeam } from "@/domain/permissions";
import { countText } from "@/domain/text";
import type { Talk } from "@/domain/types";
import { Confirm } from "@/components/Confirm";
import { fieldInput, fieldLabel } from "@/components/field-styles";
import { Stepper } from "@/components/Stepper";
import { SwitchRow } from "@/components/SwitchRow";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FormPage } from "@/features/shell/FormPage";
import { PageGate } from "@/features/shell/InnerPage";
import { useGoBack } from "@/features/shell/use-go-back";
import { talkActions } from "@/store/actions/entry";
import { useApp, useRules, useTalkWords } from "@/store/hooks";

const parent = "/comunidade/acolhimento";

/** Value of the list for a time offered in every way in. */
const ANY = "*";

/** One time to receive people: when, who leads and how many fit. Without `id`, a new one. */
export function TalkPage({ id }: { id?: string | undefined }) {
  const app = useApp();
  const t = useTalkWords();
  const talk = app.talks.find((x) => x.id === id);
  const allowed = inEntryTeam(useRules()) && usesTalks(app) && Boolean(talk || !id);
  return (
    <PageGate parent={parent} title={t.One} allowed={allowed}>
      <TalkForm talk={talk} />
    </PageGate>
  );
}

function TalkForm({ talk: given }: { talk: Talk | undefined }) {
  const goBack = useGoBack(parent);
  // Canceling it takes it from the list before the page closes.
  const [talk] = useState(given);
  const { talks, requests, people, viewer, now, entrySetup } = useApp();
  const ctx = useRules();
  const t = useTalkWords();
  const team = welcomeTeam(ctx);
  const ways = currentWays(entrySetup).filter((way) => way.talk);
  const [initial] = useState<Talk>(
    () =>
      talk ?? {
        id: newId("conversa"),
        date: fromSpParts(dayOf(new Date(now.getTime() + 2 * DAY_MS)), "19:30") ?? now,
        leaderId: viewer,
        capacity: talks.at(-1)?.capacity ?? 6,
        place: talks.at(-1)?.place ?? "Por vídeo",
        closed: false,
      },
  );
  const [d, setD] = useState(initial);
  const [error, setError] = useState("");
  const [removing, setRemoving] = useState(false);
  const set = (patch: Partial<Talk>) => {
    setError("");
    setD((c) => ({ ...c, ...patch }));
  };
  const when = spParts(d.date);
  const setWhen = (date: string, time: string) => {
    const next = fromSpParts(date, time);
    if (next) set({ date: next });
  };
  const booked = talk ? talkPeople(requests, talk.id) : [];
  const waiting = booked.filter(isWaiting);
  const moved = Boolean(talk && waiting.length && d.date.getTime() !== talk.date.getTime());
  return (
    <>
      <FormPage
        parent={parent}
        title={talk ? `Editar ${t.one}` : `${t.O === "A" ? "Nova" : "Novo"} ${t.one}`}
        dirty={JSON.stringify(d) !== JSON.stringify(initial)}
        fresh={!talk}
        submitLabel={talk ? "Salvar" : "Criar"}
        error={error}
        onSubmit={() => {
          if (!talk && d.date <= now) return setError("Escolha uma data que ainda não passou.");
          if (!team.includes(d.leaderId)) return setError("Escolha quem conduz.");
          talkActions.save({ ...d, place: d.place.trim() });
          toast(talk ? "Alterações salvas" : `${t.One} criad${t.o}`);
          goBack({ saved: true });
        }}
      >
        <div className="grid grid-cols-2 gap-3">
          <label className={fieldLabel}>
            Data *
            <Input
              type="date"
              value={when.date}
              onChange={(e) => setWhen(e.target.value, when.time)}
              className={fieldInput}
            />
          </label>
          <label className={fieldLabel}>
            Horário *
            <Input
              type="time"
              value={when.time}
              onChange={(e) => setWhen(when.date, e.target.value)}
              className={fieldInput}
            />
          </label>
        </div>
        {moved && (
          <p className="-mt-2 text-sm font-semibold">
            {countText(waiting.length, "pessoa já escolheu", "pessoas já escolheram")} este horário.
            Avise sobre a mudança.
          </p>
        )}
        <div>
          <label htmlFor="talk-leader" className={fieldLabel}>
            Quem conduz *
          </label>
          <Select
            value={team.includes(d.leaderId) ? d.leaderId : ""}
            onValueChange={(leaderId) => set({ leaderId })}
          >
            <SelectTrigger id="talk-leader" className="mt-1.5 h-11 rounded-xl bg-card">
              <SelectValue placeholder="Escolher" />
            </SelectTrigger>
            <SelectContent>
              {team.map((id) => (
                <SelectItem key={id} value={id} className="min-h-11">
                  {nameOf(people, id)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Quem conduz decide a entrada e aparece, com o telefone, para quem marcou.
          </p>
        </div>
        <label className={fieldLabel}>
          Onde
          <Input
            value={d.place}
            maxLength={80}
            onChange={(e) => set({ place: e.target.value })}
            className={fieldInput}
          />
        </label>
        {(ways.length > 1 || d.way) && (
          <div>
            <label htmlFor="talk-way" className={fieldLabel}>
              Para quem entra por
            </label>
            <Select
              value={d.way ?? ANY}
              onValueChange={(way) => set({ way: way === ANY ? undefined : way })}
            >
              <SelectTrigger id="talk-way" className="mt-1.5 h-11 rounded-xl bg-card">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ANY} className="min-h-11">
                  Qualquer forma de entrar
                </SelectItem>
                {ways.map((way) => (
                  <SelectItem key={way.id} value={way.id} className="min-h-11">
                    {way.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm font-bold">Vagas</span>
          <Stepper
            label="Vagas"
            max={50}
            value={d.capacity}
            onChange={(capacity) => set({ capacity })}
          />
        </div>
        <SwitchRow
          title="Aceitar novas inscrições"
          help={`Fecha sozinh${t.o} ao lotar ou começar.`}
          checked={!d.closed}
          onChange={(open) => set({ closed: !open })}
        />
        {talk && (
          <Button
            type="button"
            variant="ghost"
            className="h-11 rounded-xl px-2 text-destructive hover:text-destructive"
            onClick={() => setRemoving(true)}
          >
            Cancelar {t.one}
          </Button>
        )}
      </FormPage>
      <Confirm
        open={removing}
        title={`Cancelar ${t.o === "a" ? "esta" : "este"} ${t.one}?`}
        action={`Cancelar ${t.one}`}
        danger
        onCancel={() => setRemoving(false)}
        body={
          waiting.length
            ? `${countText(waiting.length, "pessoa vai", "pessoas vão")} aparecer como “Remarcar”. O app ainda não envia avisos: fale com cada uma.`
            : "O horário some da página pública."
        }
        onConfirm={() => {
          if (talk) talkActions.remove(talk.id);
          toast(`${t.One} cancelad${t.o}`);
          setRemoving(false);
        }}
      />
    </>
  );
}
