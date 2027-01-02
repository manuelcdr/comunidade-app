import { useState } from "react";
import { toast } from "sonner";
import { isGeneralAdmin } from "@/domain/access";
import { hasNewcomers } from "@/domain/newcomers";
import { dayOf } from "@/domain/dates";
import { newId } from "@/domain/ids";
import { findPerson, hasWhatsapp } from "@/domain/people";
import { canEditPerson } from "@/domain/permissions";
import { readRegistration } from "@/domain/registration";
import { capitalize } from "@/domain/text";
import { COMMUNITY, type Person } from "@/domain/types";
import { Confirm } from "@/components/Confirm";
import { fieldInput, fieldLabel } from "@/components/field-styles";
import { SwitchRow } from "@/components/SwitchRow";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PhoneField } from "@/features/people/PhoneField";
import { PhotoField } from "@/features/people/PhotoField";
import { SharingFields } from "@/features/people/SharingFields";
import { FormPage } from "@/features/shell/FormPage";
import { PageGate } from "@/features/shell/InnerPage";
import { useGoBack } from "@/features/shell/use-go-back";
import { peopleActions } from "@/store/actions/people";
import { useApp, useNewcomerWords, useRules } from "@/store/hooks";

/** Registration: the same form for the own data, for editing someone and for a new person. */
export function PersonFormPage({ id }: { /** Undefined to register someone new. */ id?: string }) {
  const { people, viewer, groups } = useApp();
  const ctx = useRules();
  const manages = ctx.mine.has("manage_people");
  const existing = findPerson(people, id);
  const allowed = id
    ? Boolean(existing) && (id === viewer || canEditPerson(groups, viewer, id, ctx.everyone))
    : manages;
  const parent = manages ? "/comunidade/pessoas" : "/comunidade";
  return (
    <PageGate parent={parent} title={id ? "Cadastro" : "Cadastrar pessoa"} allowed={allowed}>
      <PersonForm existing={existing} parent={parent} />
    </PageGate>
  );
}

function PersonForm({ existing, parent }: { existing: Person | undefined; parent: string }) {
  const goBack = useGoBack(parent);
  const { people, viewer, groups, settings, now } = useApp();
  const ctx = useRules();
  const newcomer = useNewcomerWords();
  const self = existing?.personId === viewer;
  const manages = ctx.mine.has("manage_people");
  const [initial] = useState<Person>(
    () =>
      existing ?? {
        personId: newId("pessoa"),
        name: "",
        initials: "",
        phone: "",
        role: "",
        active: true,
        newcomer: hasNewcomers(settings.modules),
        privacy: { birthday: true, whatsapp: true },
      },
  );
  const [d, setD] = useState(initial);
  const [error, setError] = useState("");
  const [stopping, setStopping] = useState(false);
  const set = (patch: Partial<Person>) => {
    setError("");
    setD((current) => ({ ...current, ...patch }));
  };

  const completing = self && Boolean(existing?.incomplete);
  const submit = () => {
    const result = readRegistration(d, { people, now, namesOwner: manages });
    if ("error" in result) return setError(result.error);
    peopleActions.save(result.person);
    toast(existing ? "Dados salvos" : `${result.person.name} entrou na comunidade`);
    goBack({ saved: true });
  };

  const lastAdmin =
    isGeneralAdmin(groups, d.personId) && (groups[COMMUNITY]?.admins.length ?? 0) < 2;

  return (
    <>
      <FormPage
        parent={parent}
        title={
          completing
            ? "Complete seu cadastro"
            : self
              ? "Meus dados"
              : existing
                ? "Editar cadastro"
                : "Cadastrar pessoa"
        }
        dirty={JSON.stringify(d) !== JSON.stringify(initial)}
        {...(completing && {
          description: "Confira os dados e escolha o que as outras pessoas veem.",
        })}
        fresh={!existing || completing}
        submitLabel={existing ? "Salvar" : "Cadastrar"}
        error={error}
        onSubmit={submit}
      >
        <PhotoField
          name={d.name}
          photo={d.photo}
          onChange={(photo) => set({ photo })}
          onError={setError}
        />
        <label className={fieldLabel}>
          Nome completo *
          <Input
            value={d.name}
            maxLength={80}
            onChange={(e) => set({ name: e.target.value })}
            className={fieldInput}
          />
        </label>
        <label className={fieldLabel}>
          Nome curto ou apelido{" "}
          <span className="font-normal text-muted-foreground">(opcional)</span>
          <Input
            value={d.nickname ?? ""}
            maxLength={40}
            onChange={(e) => set({ nickname: e.target.value || undefined })}
            className={fieldInput}
          />
        </label>
        <PhoneField phone={d.phone} whatsapp={hasWhatsapp(d)} onChange={set} />
        <label className={fieldLabel}>
          Aniversário <span className="font-normal text-muted-foreground">(opcional)</span>
          <Input
            type="date"
            max={dayOf(now)}
            value={d.birthday ?? ""}
            onChange={(e) => set({ birthday: e.target.value || undefined })}
            className={fieldInput}
          />
          <span className="mt-1.5 block font-normal text-muted-foreground">
            As outras pessoas veem só o dia e o mês.
          </span>
        </label>
        {manages && (
          <label className={fieldLabel}>
            O que faz na comunidade{" "}
            <span className="font-normal text-muted-foreground">(aparece no perfil)</span>
            <Input
              value={d.role}
              maxLength={60}
              placeholder="Ex.: Coral · Regente"
              onChange={(e) => set({ role: e.target.value })}
              className={fieldInput}
            />
          </label>
        )}
        {manages && hasNewcomers(settings.modules) && (
          <SwitchRow
            title={capitalize(newcomer.one)}
            help={`O nome só aparece para quem cuida de ${newcomer.many}.`}
            checked={Boolean(d.newcomer)}
            onChange={(newcomer) => set({ newcomer })}
          />
        )}
        <SharingFields
          value={d.privacy}
          whatsapp={hasWhatsapp(d)}
          onChange={(privacy) => set({ privacy })}
        />
        {existing && !self && manages && (
          <div>
            {lastAdmin && (
              <p className="text-sm text-muted-foreground">
                É a única pessoa da administração geral. Escolha outra antes de desativar.
              </p>
            )}
            {d.active ? (
              <Button
                type="button"
                variant="ghost"
                disabled={lastAdmin}
                className="h-11 rounded-xl px-2 text-destructive hover:text-destructive"
                onClick={() => setStopping(true)}
              >
                Desativar cadastro
              </Button>
            ) : (
              <SwitchRow
                title="Cadastro ativo"
                help="Volta para as listas da comunidade."
                checked={d.active}
                onChange={(active) => set({ active })}
              />
            )}
          </div>
        )}
      </FormPage>
      <Confirm
        open={stopping}
        title={`Desativar ${existing?.name ?? ""}?`}
        action="Desativar"
        danger
        onCancel={() => setStopping(false)}
        body="A pessoa sai das listas, dos grupos e das presenças que ainda não aconteceram. O histórico continua. Se um dia voltar, escolha de novo os grupos dela."
        onConfirm={() => {
          peopleActions.deactivate(d.personId);
          toast("Cadastro desativado");
          setStopping(false);
          goBack({ saved: true });
        }}
      />
    </>
  );
}
