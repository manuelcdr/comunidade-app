import type { ReactNode } from "react";
import { talkTerms, talkWords } from "@/domain/terms";
import { fieldInput, fieldLabel } from "@/components/field-styles";
import { SegmentedControl } from "@/components/SegmentedControl";
import { SwitchRow } from "@/components/SwitchRow";
import { TermField } from "@/components/TermField";
import { Input } from "@/components/ui/input";
import type { SetupTabProps } from "@/features/entry/setup/WaySetupPage";
import { useApp, useWords } from "@/store/hooks";

const keepOptions = [
  { value: "0", label: "Sempre" },
  { value: "365", label: "1 ano" },
  { value: "90", label: "90 dias" },
];

/** What happens before entering, where the person goes (`children`) and who sees what. */
export function RulesTab({ way, onChange, children }: SetupTabProps & { children: ReactNode }) {
  const w = useWords();
  const { modules } = useApp().settings;
  const t = talkWords(way.talkTerm);
  return (
    <>
      <label className={fieldLabel}>
        Nome *
        <Input
          value={way.name}
          maxLength={40}
          placeholder="Ex.: Quero conhecer"
          onChange={(e) => onChange({ name: e.target.value })}
          className={fieldInput}
        />
        <span className="mt-1.5 block font-normal text-muted-foreground">
          Aparece para a equipe e para quem abre o link geral.
        </span>
      </label>
      <section className="space-y-3">
        <h3 className="font-display text-lg font-semibold">Antes de entrar</h3>
        <SwitchRow
          title="Ter uma conversa antes"
          help={
            way.talk
              ? "A pessoa marca um horário, e quem conduz decide a entrada."
              : "A equipe decide pelas respostas."
          }
          checked={way.talk}
          onChange={(talk) => onChange({ talk })}
        />
        {way.talk && (
          <div className="space-y-4 animate-in fade-in slide-in-from-top-1 duration-200">
            <TermField
              id="talk-term"
              label="Nome desta etapa"
              gender
              ready={talkTerms}
              value={way.talkTerm}
              onChange={(talkTerm) => onChange({ talkTerm })}
            />
            <label className={fieldLabel}>
              O que esperar d{t.o} {t.one}
              <Input
                value={way.talkInfo}
                maxLength={120}
                placeholder="Ex.: por vídeo, cerca de 1 hora"
                onChange={(e) => onChange({ talkInfo: e.target.value })}
                className={fieldInput}
              />
            </label>
            {/* Without a talk, nobody leads it: the whole team decides. */}
            <div>
              <span className={fieldLabel}>Quem vê as respostas e anotações</span>
              <SegmentedControl
                label="Quem vê as respostas e anotações"
                className="mt-1.5"
                options={[
                  { value: "team", label: "Toda a equipe" },
                  { value: "leader", label: "Só quem conduz" },
                ]}
                value={way.answersFor}
                onChange={(answersFor) =>
                  onChange({ answersFor: answersFor === "leader" ? "leader" : "team" })
                }
              />
              <p className="mt-1.5 text-sm text-muted-foreground">
                A administração geral sempre vê.
              </p>
            </div>
          </div>
        )}
        {modules.events && (
          <SwitchRow
            title={`Escolher ${w.o} primeir${w.o} ${w.one}`}
            help={`A página mostra ${w.o}s ${w.many} marcad${w.o}s para receber quem chega.`}
            checked={way.chooseEvent}
            onChange={(chooseEvent) => onChange({ chooseEvent })}
          />
        )}
      </section>
      {children}
      <div>
        <span className={fieldLabel}>Guardar respostas e anotações depois da decisão</span>
        <SegmentedControl
          label="Guardar respostas e anotações depois da decisão"
          className="mt-1.5"
          options={keepOptions}
          value={String(way.keepDays)}
          onChange={(days) => onChange({ keepDays: Number(days) })}
        />
        <p className="mt-1.5 text-sm text-muted-foreground">
          Nome, telefone e datas continuam no histórico.
        </p>
      </div>
    </>
  );
}
