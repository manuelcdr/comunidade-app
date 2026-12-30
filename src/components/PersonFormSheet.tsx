import { useRef, useState } from "react";
import { Camera, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { COMMUNITY, type Person } from "@/data/community";
import { PersonAvatar } from "@/components/PersonAvatar";
import { Confirm, fieldInput, fieldLabel, FormSheet, SwitchRow } from "@/components/sheet-parts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { appStore, deactivatePerson, findPerson, useApp, useRules } from "@/lib/app-store";
import { newId } from "@/lib/event-rules";
import { isGeneralAdmin } from "@/lib/group-rules";
import { squarePhoto } from "@/lib/image";
import { formatPhone, initialsOf, isValidPhone, phoneOwner } from "@/lib/people";
import { spParts } from "@/lib/sp-date";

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
  const fileRef = useRef<HTMLInputElement>(null);
  const set = (patch: Partial<Person>) => {
    setError("");
    setD((current) => ({ ...current, ...patch }));
  };

  const submit = () => {
    const name = d.name.trim().replace(/\s+/g, " ");
    if (!name) return setError("Escreva o nome.");
    if (!isValidPhone(d.phone))
      return setError("Escreva o WhatsApp com DDD, como (11) 98765-4321.");
    const owner = phoneOwner(people, d.phone, d.personId);
    if (owner)
      return setError(
        manages
          ? `Este WhatsApp já é de ${owner.name}.`
          : "Este WhatsApp já está em outro cadastro.",
      );
    if (d.birthday && d.birthday > spParts(now).date)
      return setError("O aniversário não pode ser uma data futura.");
    appStore.savePerson({
      ...d,
      name,
      initials: initialsOf(name),
      nickname: d.nickname?.trim() || undefined,
      phone: formatPhone(d.phone),
      role: d.role.trim(),
    });
    toast(existing ? "Dados salvos" : `${name} entrou na comunidade`);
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
        blockClose={stopping}
        onClose={onClose}
        onSubmit={submit}
      >
        <div className="flex items-center gap-4">
          <PersonAvatar
            person={{ name: d.name || "?", photo: d.photo }}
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
              {d.photo ? "Trocar foto" : "Adicionar foto"}
            </Button>
            {d.photo && (
              <Button
                type="button"
                variant="ghost"
                className="h-11 rounded-xl px-2 text-destructive hover:text-destructive"
                onClick={() => set({ photo: undefined })}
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
                  .then((photo) => set({ photo }))
                  .catch(() => setError("Não foi possível abrir esta imagem."));
            }}
          />
        </div>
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
            max={spParts(now).date}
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
        {error && (
          <p role="alert" className="text-sm font-semibold text-destructive">
            {error}
          </p>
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
          appStore.set((s) => deactivatePerson(s, d.personId));
          toast("Cadastro desativado");
          setStopping(false);
          onClose();
        }}
      />
    </>
  );
}
