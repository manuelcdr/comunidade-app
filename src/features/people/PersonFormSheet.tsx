import { useRef, useState } from "react";
import { Camera, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { isGeneralAdmin } from "@/domain/access";
import { dayOf } from "@/domain/dates";
import { newId } from "@/domain/ids";
import { findPerson, formatPhone, isValidPhone } from "@/domain/people";
import { readRegistration } from "@/domain/registration";
import { COMMUNITY, type Person } from "@/domain/types";
import { Confirm } from "@/components/Confirm";
import { fieldInput, fieldLabel } from "@/components/field-styles";
import { FormSheet } from "@/components/FormSheet";
import { SwitchRow } from "@/components/SwitchRow";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PersonAvatar } from "@/features/people/PersonAvatar";
import { squarePhoto } from "@/lib/image";
import { peopleActions } from "@/store/actions/people";
import { useApp, useRules } from "@/store/hooks";

/** Registration: the same form for "Meu perfil", for editing someone and for a new person. */
export function PersonFormSheet({
  personId,
  onClose,
}: {
  /** Undefined to register someone new. */
  personId?: string | undefined;
  onClose: () => void;
}) {
  const { people, viewer, groups, settings, now } = useApp();
  const ctx = useRules();
  const existing = findPerson(people, personId);
  const self = personId === viewer;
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
        newcomer: settings.modules.newcomers,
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

  const submit = () => {
    const result = readRegistration(d, { people, now, namesOwner: manages });
    if ("error" in result) return setError(result.error);
    peopleActions.save(result.person);
    toast(existing ? "Dados salvos" : `${result.person.name} entrou na comunidade`);
    onClose();
  };

  const lastAdmin =
    isGeneralAdmin(groups, d.personId) && (groups[COMMUNITY]?.admins.length ?? 0) < 2;

  return (
    <>
      <FormSheet
        title={self ? "Meus dados" : existing ? "Editar cadastro" : "Cadastrar pessoa"}
        dirty={JSON.stringify(d) !== JSON.stringify(initial)}
        fresh={!existing}
        submitLabel={existing ? "Salvar" : "Cadastrar"}
        error={error}
        blockClose={stopping}
        onClose={onClose}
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
            autoComplete="off"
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
            autoComplete="off"
            onChange={(e) => set({ nickname: e.target.value || undefined })}
            className={fieldInput}
          />
        </label>
        <label className={fieldLabel}>
          WhatsApp *
          <Input
            type="tel"
            inputMode="tel"
            autoComplete="off"
            placeholder="(11) 98765-4321"
            value={d.phone}
            onChange={(e) => set({ phone: e.target.value })}
            onBlur={() => isValidPhone(d.phone) && set({ phone: formatPhone(d.phone) })}
            className={fieldInput}
          />
        </label>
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
              autoComplete="off"
              placeholder="Ex.: Coral · Regente"
              onChange={(e) => set({ role: e.target.value })}
              className={fieldInput}
            />
          </label>
        )}
        {manages && settings.modules.newcomers && (
          <SwitchRow
            title="Novato"
            help="O nome só aparece para quem cuida dos novatos."
            checked={Boolean(d.newcomer)}
            onChange={(newcomer) => set({ newcomer })}
          />
        )}
        <section className="space-y-2">
          <h3 className="text-sm font-bold">O que as outras pessoas veem</h3>
          {settings.modules.birthdays && (
            <SwitchRow
              title="Aniversário"
              checked={d.privacy.birthday}
              onChange={(birthday) => set({ privacy: { ...d.privacy, birthday } })}
            />
          )}
          <SwitchRow
            title="Botão do WhatsApp"
            help="Sempre aparece para quem procura um responsável ou organizador."
            checked={d.privacy.whatsapp}
            onChange={(whatsapp) => set({ privacy: { ...d.privacy, whatsapp } })}
          />
        </section>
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
      </FormSheet>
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
          onClose();
        }}
      />
    </>
  );
}

function PhotoField({
  name,
  photo,
  onChange,
  onError,
}: {
  name: string;
  photo: string | undefined;
  onChange: (photo: string | undefined) => void;
  onError: (message: string) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  return (
    <div className="flex items-center gap-4">
      <PersonAvatar
        person={{ name: name || "?", photo }}
        className="h-24 w-24 rounded-2xl text-2xl"
      />
      <div className="flex flex-col items-start">
        <Button
          type="button"
          variant="ghost"
          className="h-11 rounded-xl px-2"
          onClick={() => fileRef.current?.click()}
        >
          <Camera aria-hidden className="h-4 w-4" />
          {photo ? "Trocar foto" : "Adicionar foto"}
        </Button>
        {photo && (
          <Button
            type="button"
            variant="ghost"
            className="h-11 rounded-xl px-2 text-destructive hover:text-destructive"
            onClick={() => onChange(undefined)}
          >
            <Trash2 aria-hidden className="h-4 w-4" />
            Remover foto
          </Button>
        )}
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file)
            squarePhoto(file)
              .then(onChange)
              .catch(() => onError("Não foi possível abrir esta imagem."));
        }}
      />
    </div>
  );
}
