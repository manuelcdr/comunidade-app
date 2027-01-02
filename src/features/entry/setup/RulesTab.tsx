import { newcomerTerms, newcomerWords, talkTerms, talkWords } from "@/domain/terms";
import type { TermChoice } from "@/domain/types";
import { fieldInput, fieldLabel } from "@/components/field-styles";
import { SegmentedControl } from "@/components/SegmentedControl";
import { Stepper } from "@/components/Stepper";
import { SwitchRow } from "@/components/SwitchRow";
import { TermField } from "@/components/TermField";
import { Input } from "@/components/ui/input";
import type { SetupTabProps } from "@/features/entry/setup/EntrySetupPage";
import { useApp, useWords } from "@/store/hooks";

const keepOptions = [
  { value: "0", label: "Sempre" },
  { value: "365", label: "1 ano" },
  { value: "90", label: "90 dias" },
];

/** Words, steps and who sees what. */
export function RulesTab({
  config,
  welcome,
  onChange,
  term,
  onTerm,
}: SetupTabProps & {
  /** How whoever is arriving is called; belongs to the community, not to the module. */
  term: TermChoice;
  onTerm: (term: TermChoice) => void;
}) {
  const w = useWords();
  const { events } = useApp().settings.modules;
  const t = talkWords(welcome?.talkTerm ?? "conversa");
  return (
    <>
      <label className={fieldLabel}>
        Nome no app *
        <Input
          value={config.name}
          maxLength={24}
          onChange={(e) => onChange({ name: e.target.value })}
          className={fieldInput}
        />
      </label>
      {welcome && (
        <>
          <TermField
            id="newcomer-term"
            label="Como vocês chamam quem está chegando"
            ready={newcomerTerms}
            value={term}
            onChange={onTerm}
          />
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
            {events && (
              <SwitchRow
                title={`Escolher ${w.o} primeir${w.o} ${w.one}`}
                help={`A página mostra ${w.o}s ${w.many} marcad${w.o}s para receber quem chega.`}
                checked={welcome.chooseEvent}
                onChange={(chooseEvent) => onChange({ chooseEvent })}
              />
            )}
          </section>
          {events && (
            <div>
              <span className={fieldLabel}>Quando deixa de ser {newcomerWords(term).one}</span>
              <SegmentedControl
                label="Quando deixa de ser recém-chegado"
                className="mt-1.5"
                options={[
                  { value: "auto", label: `Depois de ${w.many}` },
                  { value: "manual", label: "À mão" },
                ]}
                value={welcome.graduateAfter ? "auto" : "manual"}
                onChange={(v) => onChange({ graduateAfter: v === "auto" ? 1 : 0 })}
              />
              {welcome.graduateAfter > 0 ? (
                <div className="mt-2 flex items-center justify-between gap-3">
                  <span className="text-sm">Quant{w.o}s, contando no dia seguinte</span>
                  <Stepper
                    label={`Quant${w.o}s ${w.many}`}
                    value={welcome.graduateAfter}
                    onChange={(graduateAfter) => onChange({ graduateAfter })}
                  />
                </div>
              ) : (
                <p className="mt-1.5 text-sm text-muted-foreground">
                  Quem cadastra pessoas desmarca no cadastro.
                </p>
              )}
            </div>
          )}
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
        </>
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
