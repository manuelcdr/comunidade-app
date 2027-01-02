import { hasNewcomers } from "@/domain/newcomers";
import { talkTerms, talkWords } from "@/domain/terms";
import { fieldInput, fieldLabel } from "@/components/field-styles";
import { SegmentedControl } from "@/components/SegmentedControl";
import { SwitchRow } from "@/components/SwitchRow";
import { TermField } from "@/components/TermField";
import { Input } from "@/components/ui/input";
import type { SetupTabProps } from "@/features/entry/setup/WaySetupPage";
import { useApp, useNewcomerWords, useWords } from "@/store/hooks";

const keepOptions = [
  { value: "0", label: "Sempre" },
  { value: "365", label: "1 ano" },
  { value: "90", label: "90 dias" },
];

/** What happens before entering, how the person enters and who sees what. */
export function RulesTab({ config, welcome, onChange }: SetupTabProps) {
  const w = useWords();
  const { modules } = useApp().settings;
  const newcomer = useNewcomerWords();
  const t = talkWords(welcome?.talkTerm ?? "conversa");
  return (
    <>
      {welcome && (
        <>
          <section className="space-y-3">
            <h3 className="font-display text-lg font-semibold">Antes de participar</h3>
            <SwitchRow
              title="Ter uma conversa antes"
              help="Desligada, a equipe decide só pelas respostas."
              checked={welcome.talk}
              onChange={(talk) => onChange({ talk })}
            />
            {welcome.talk && (
              <>
                <TermField
                  id="talk-term"
                  label="Nome desta etapa"
                  gender
                  ready={talkTerms}
                  value={welcome.talkTerm}
                  onChange={(talkTerm) => onChange({ talkTerm })}
                />
                <label className={fieldLabel}>
                  O que esperar d{t.o} {t.one}
                  <Input
                    value={welcome.talkInfo}
                    maxLength={120}
                    onChange={(e) => onChange({ talkInfo: e.target.value })}
                    className={fieldInput}
                  />
                </label>
              </>
            )}
            {modules.events && (
              <SwitchRow
                title={`Escolher ${w.o} primeir${w.o} ${w.one}`}
                help={`A página mostra ${w.o}s ${w.many} marcad${w.o}s para receber quem chega.`}
                checked={welcome.chooseEvent}
                onChange={(chooseEvent) => onChange({ chooseEvent })}
              />
            )}
          </section>
          {/* Without a talk, nobody leads it: the whole team decides. */}
          {welcome.talk && (
            <div>
              <span className={fieldLabel}>Quem vê as respostas e anotações</span>
              <SegmentedControl
                label="Quem vê as respostas e anotações"
                className="mt-1.5"
                options={[
                  { value: "team", label: "Toda a equipe" },
                  { value: "leader", label: "Só quem conduz" },
                ]}
                value={welcome.answersFor}
                onChange={(answersFor) =>
                  onChange({ answersFor: answersFor === "leader" ? "leader" : "team" })
                }
              />
              <p className="mt-1.5 text-sm text-muted-foreground">
                A administração geral sempre vê. A equipe é quem participa de um grupo com este
                acesso.
              </p>
            </div>
          )}
        </>
      )}
      {hasNewcomers(modules) && (
        <SwitchRow
          title={`Entra como ${newcomer.one}`}
          help={
            config.newcomer
              ? "A equipe acompanha e vê o nome separado nas listas."
              : "Entra como quem já é da comunidade."
          }
          checked={config.newcomer}
          onChange={(on) => onChange({ newcomer: on })}
        />
      )}
      <div>
        <span className={fieldLabel}>Guardar respostas e anotações depois da decisão</span>
        <SegmentedControl
          label="Guardar respostas e anotações depois da decisão"
          className="mt-1.5"
          options={keepOptions}
          value={String(config.keepDays)}
          onChange={(days) => onChange({ keepDays: Number(days) })}
        />
        <p className="mt-1.5 text-sm text-muted-foreground">
          Nome, telefone e datas continuam no histórico.
        </p>
      </div>
    </>
  );
}
