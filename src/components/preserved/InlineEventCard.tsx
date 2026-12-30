/** Edição no próprio card — preservada para uso futuro.
 * Implementação inativa: não importar no fluxo atual da timeline.
 * Mantém rascunho, campos inline e configurações originais para eventual retomada.
 */
import { useEffect, useRef, useState } from "react";
import {
  Ban,
  BookOpen,
  Check,
  ChevronDown,
  Clock,
  Flame,
  Gift,
  HandCoins,
  HandHeart,
  ImagePlus,
  Lock,
  SlidersHorizontal,
  Trash2,
  Heart,
  Hourglass,
  MapPin,
  Music,
  Phone,
  Settings,
  UtensilsCrossed,
  Users,
} from "lucide-react";
import type { GroupId, CommunityEvent } from "@/components/preserved/legacy-community";
import { groups, presenceState } from "@/components/preserved/legacy-community";
import { fromSpParts, spParts } from "@/lib/sp-date";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { OpenClosedToggle } from "@/components/OpenClosedToggle";
import { EventSettingsSheet } from "@/components/preserved/EventSettingsSheet";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  PersonProfileSheet,
  type PersonProfile,
} from "@/components/preserved/LegacyPersonProfileSheet";
import luciaPhoto from "@/assets/participant-lucia.jpg";
import breadCover from "@/assets/event-bread-workshop.jpg";
import musicCover from "@/assets/event-youth-music.jpg";

const eventCovers: Record<string, { src: string; alt: string }> = {
  bread: { src: breadCover, alt: "Pessoas preparando pães juntas" },
  music: { src: musicCover, alt: "Jovens reunidos para cantar e tocar música" },
};

function coverOf(cover: string) {
  return eventCovers[cover] ?? { src: cover, alt: "Capa do encontro" };
}

function countLabel(count: number, capacity?: number) {
  return capacity != null ? `${count}/${capacity}` : `${count}`;
}

const groupIcons: Record<GroupId, typeof Flame> = {
  comunidade: Users,
  jovens: Flame,
  coral: Music,
  acolhimento: Heart,
  oracao: BookOpen,
  convivencia: UtensilsCrossed,
};

const groupTextClass: Record<GroupId, string> = {
  comunidade: "text-primary",
  jovens: "text-grp-jovens",
  coral: "text-grp-coral",
  acolhimento: "text-grp-acolhimento",
  oracao: "text-grp-oracao",
  convivencia: "text-grp-convivencia",
};

function initials(name: string) {
  return name
    .split(" ")
    .filter((p) => p.length > 2 || p === p.toUpperCase())
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
}

function ContributionLine({ event }: { event: CommunityEvent }) {
  const Icon =
    event.contribution.kind === "gratuito"
      ? Gift
      : event.contribution.kind === "voluntario"
        ? HandHeart
        : HandCoins;
  const label =
    event.contribution.kind === "gratuito"
      ? "Gratuito"
      : event.contribution.kind === "voluntario"
        ? "Contribuição voluntária"
        : event.contribution.label;
  return (
    <p className="flex items-center gap-2 text-sm font-semibold text-foreground/80">
      <Icon aria-hidden className="h-4 w-4 shrink-0" />
      <span>{label}</span>
    </p>
  );
}

function Disclosure({
  icon: Icon,
  label,
  open,
  onToggle,
  children,
}: {
  icon: typeof ChevronDown;
  label: string;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="border-t border-border/70">
      <Button
        type="button"
        variant="ghost"
        onClick={onToggle}
        aria-expanded={open}
        className="tap-target h-auto w-full justify-between rounded-none px-5 py-3 text-left text-sm font-bold text-foreground/80 hover:bg-transparent hover:text-foreground"
      >
        <span className="flex items-center gap-2.5">
          <Icon aria-hidden className="h-4 w-4 text-muted-foreground" />
          {label}
        </span>
        <ChevronDown
          aria-hidden
          className={cn(
            "h-4 w-4 text-muted-foreground transition-transform duration-200",
            open && "rotate-180",
          )}
        />
      </Button>
      {open && (
        <div className="animate-in fade-in slide-in-from-top-1 px-5 pb-4 duration-200">
          {children}
        </div>
      )}
    </div>
  );
}

export function PreservedInlineEventCard({
  event,
  onConfirm,
  onCancel,
  editing = false,
  onToggleEdit,
  onDirtyChange,
  onSave,
  onCancelEdit,
}: {
  event: CommunityEvent;
  onConfirm: (id: string) => void;
  onCancel: (id: string) => void;
  editing?: boolean;
  onToggleEdit?: (id: string) => void;
  onDirtyChange?: (dirty: boolean) => void;
  onSave?: (event: CommunityEvent) => void;
  onCancelEdit?: () => void;
}) {
  const [draft, setDraft] = useState<CommunityEvent>(event);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (editing) setDraft(event);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editing]);
  const view = editing ? draft : event;
  const dirty = editing && JSON.stringify(draft) !== JSON.stringify(event);
  useEffect(() => {
    if (editing) onDirtyChange?.(dirty);
  }, [dirty, editing, onDirtyChange]);
  const patch = (p: Partial<CommunityEvent>) => setDraft((d) => ({ ...d, ...p }));
  const state = presenceState(view);

  const [openSection, setOpenSection] = useState<"guidance" | "contacts" | null>(null);
  const [peopleOpen, setPeopleOpen] = useState(false);
  const [askingCancel, setAskingCancel] = useState(false);
  const [selectedPerson, setSelectedPerson] = useState<PersonProfile | null>(null);

  const group = groups[view.groupId];
  const GroupIcon = groupIcons[view.groupId];
  const canceled = state === "canceled";
  const confirmedPeople = view.confirmedPeople ?? [];
  const toggle = (section: "guidance" | "contacts") =>
    setOpenSection((cur) => (cur === section ? null : section));

  return (
    <article
      className={cn(
        "overflow-hidden rounded-2xl border border-border/80 bg-card shadow-[0_1px_2px_oklch(0.4_0.05_60/0.06)] transition-opacity",
        canceled && !editing && "opacity-70",
        editing && "border-primary/50 ring-2 ring-primary/20",
      )}
    >
      {view.cover && (
        <div className="relative">
          <img
            src={coverOf(view.cover).src}
            alt={coverOf(view.cover).alt}
            loading="lazy"
            width={1504}
            height={608}
            className="aspect-[2.5/1] w-full object-cover"
          />
          {editing && (
            <div className="animate-in fade-in absolute bottom-2 right-2 flex gap-2 duration-200">
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() => fileRef.current?.click()}
                className="h-9 gap-1.5 rounded-full font-bold shadow-sm"
              >
                <ImagePlus aria-hidden className="h-4 w-4" /> Trocar
              </Button>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() => patch({ cover: undefined })}
                aria-label="Remover capa"
                className="h-9 w-9 rounded-full p-0 text-destructive shadow-sm"
              >
                <Trash2 aria-hidden className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      )}
      {editing && !view.cover && (
        <div className="animate-in fade-in slide-in-from-top-1 px-5 pt-4 duration-200">
          <Button
            type="button"
            variant="ghost"
            onClick={() => fileRef.current?.click()}
            className="h-11 w-full gap-2 rounded-xl border border-dashed border-border font-bold text-muted-foreground hover:text-foreground"
          >
            <ImagePlus aria-hidden className="h-5 w-5" /> Adicionar capa
          </Button>
        </div>
      )}
      {editing && (
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) patch({ cover: URL.createObjectURL(file) });
            e.target.value = "";
          }}
        />
      )}
      <div className="px-5 pt-4">
        <div className="flex min-h-11 items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 font-display text-lg font-semibold text-foreground">
            <Clock aria-hidden className="h-5 w-5 text-muted-foreground" />
            {editing ? (
              <Input
                type="time"
                aria-label="Horário"
                value={spParts(view.date).time}
                onChange={(e) => {
                  const d = fromSpParts(spParts(view.date).date, e.target.value);
                  if (d) patch({ date: d });
                }}
                className="h-10 w-32 rounded-xl bg-background font-display text-lg font-semibold"
              />
            ) : (
              view.date.toLocaleTimeString("pt-BR", {
                hour: "2-digit",
                minute: "2-digit",
                timeZone: "America/Sao_Paulo",
              })
            )}
          </span>
          {editing && (
            <span className="ml-auto text-xs font-bold uppercase tracking-wide text-primary">
              Editando
            </span>
          )}
          {view.canEdit && (
            <Button
              variant="ghost"
              size="icon"
              aria-label={editing ? `Sair da edição de ${event.title}` : `Editar ${event.title}`}
              aria-pressed={editing}
              onClick={() => onToggleEdit?.(view.id)}
              className={cn(
                "h-11 w-11 rounded-full text-muted-foreground hover:text-foreground",
                editing && "bg-primary/10 text-primary",
              )}
            >
              <Settings aria-hidden className="h-5 w-5" />
            </Button>
          )}
        </div>

        <h3 className="mt-1 flex items-start gap-2 font-display text-xl font-semibold leading-snug tracking-tight">
          <GroupIcon
            aria-label={group.name}
            className={cn("mt-1 h-5 w-5 shrink-0", groupTextClass[view.groupId])}
          />
          {editing ? (
            <Input
              aria-label="Título"
              value={view.title}
              maxLength={80}
              onChange={(e) => patch({ title: e.target.value })}
              className="h-11 rounded-xl bg-background font-display text-xl font-semibold"
            />
          ) : (
            <span className={cn(canceled && "line-through decoration-destructive/60 decoration-2")}>
              {view.title}
            </span>
          )}
        </h3>

        <div className="mt-2.5 space-y-1.5">
          <p className="flex items-start gap-2 text-sm font-semibold text-foreground/80">
            <MapPin aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
            {editing ? (
              <Input
                aria-label="Local"
                value={view.location}
                maxLength={120}
                onChange={(e) => patch({ location: e.target.value })}
                className="h-10 rounded-xl bg-background"
              />
            ) : (
              <span>{view.location}</span>
            )}
          </p>
          {editing ? (
            <ContributionEditor
              value={view.contribution}
              onChange={(contribution) => patch({ contribution })}
            />
          ) : (
            !canceled && <ContributionLine event={view} />
          )}
        </div>
      </div>

      <div className="px-5 pt-3.5">
        {editing ? (
          <div className="animate-in fade-in slide-in-from-top-1 space-y-1.5 duration-200">
            <p className="text-sm font-bold text-foreground/80">Confirmações de presença</p>
            <OpenClosedToggle
              value={view.confirmationsOpen !== false}
              onChange={(open) => patch({ confirmationsOpen: open })}
            />
          </div>
        ) : canceled ? (
          <div className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-destructive/12 px-4 text-sm font-bold text-destructive">
            <Ban aria-hidden className="h-4 w-4 shrink-0" />
            <span>Encontro cancelado</span>
          </div>
        ) : state === "confirmed" ? (
          <>
            <div className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-accent/15 px-4 text-sm font-bold text-accent">
              <Check aria-hidden className="h-4 w-4 shrink-0" />
              <span>Presença confirmada</span>
            </div>
            {!askingCancel && (
              <Button
                type="button"
                variant="ghost"
                onClick={() => setAskingCancel(true)}
                className="animate-in fade-in slide-in-from-top-1 tap-target mt-0.5 h-10 w-full rounded-xl px-4 text-sm font-bold text-muted-foreground duration-200 hover:text-foreground"
              >
                Cancelar minha presença
              </Button>
            )}
            {askingCancel && (
              <div className="animate-in fade-in slide-in-from-top-1 mt-0.5 rounded-xl bg-secondary p-3 duration-200">
                <p className="text-sm font-semibold text-secondary-foreground">
                  Quer mesmo cancelar sua presença?
                </p>
                <div className="mt-2.5 grid grid-cols-2 gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setAskingCancel(false)}
                    className="tap-target h-11 rounded-xl bg-card px-3 text-sm font-bold text-foreground shadow-sm active:scale-[0.98]"
                  >
                    Manter presença
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => {
                      setAskingCancel(false);
                      onCancel(view.id);
                    }}
                    className="tap-target h-11 rounded-xl bg-destructive/12 px-3 text-sm font-bold text-destructive active:scale-[0.98]"
                  >
                    Sim, cancelar
                  </Button>
                </div>
              </div>
            )}
          </>
        ) : state === "open" ? (
          <Button
            type="button"
            onClick={() => onConfirm(view.id)}
            className="tap-target h-11 w-full rounded-xl px-4 text-base font-bold active:scale-[0.98]"
          >
            Confirmar presença
          </Button>
        ) : state === "paused" ? (
          <div className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-secondary px-4 text-sm font-bold text-muted-foreground">
            <Lock aria-hidden className="h-4 w-4 shrink-0" />
            <span>Confirmações fechadas</span>
          </div>
        ) : state === "full" ? (
          <div className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-secondary px-4 text-sm font-bold text-muted-foreground">
            <Users aria-hidden className="h-4 w-4 shrink-0" />
            <span>Encontro lotado</span>
          </div>
        ) : (
          <div className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-secondary px-4 text-sm font-bold text-muted-foreground">
            <Hourglass aria-hidden className="h-4 w-4 shrink-0" />
            <span>Confirmações encerradas</span>
          </div>
        )}
      </div>

      {view.confirmationAccess !== "none" && (
        <div className="mt-3.5 border-t border-border/70">
          {view.confirmationAccess === "list" ? (
            <>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setPeopleOpen((open) => !open)}
                aria-expanded={peopleOpen}
                className="tap-target h-auto w-full justify-between rounded-none px-5 py-3 text-left text-sm font-bold text-foreground/80 hover:bg-transparent hover:text-foreground"
              >
                <span className="flex items-center gap-2.5">
                  <Users aria-hidden className="h-4 w-4 text-muted-foreground" />
                  Confirmados · {countLabel(confirmedPeople.length, view.capacity)}
                </span>
                <ChevronDown
                  aria-hidden
                  className={cn(
                    "h-4 w-4 text-muted-foreground transition-transform duration-200",
                    peopleOpen && "rotate-180",
                  )}
                />
              </Button>
              {peopleOpen && (
                <div className="animate-in fade-in slide-in-from-top-1 px-5 pb-4 duration-200">
                  <p className="mb-3 text-sm font-semibold text-foreground/80">
                    {confirmedPeople.length}{" "}
                    {confirmedPeople.length === 1 ? "pessoa confirmada" : "pessoas confirmadas"}
                    {view.capacity != null && ` · limite de ${view.capacity}`}
                  </p>
                  <PeopleList
                    people={confirmedPeople.filter((person) => !person.newcomer)}
                    onSelect={setSelectedPerson}
                  />
                  {view.canViewNewcomers && confirmedPeople.some((person) => person.newcomer) && (
                    <div className="mt-4 border-t border-border/70 pt-3">
                      <p className="mb-3 text-sm font-bold text-foreground/80">
                        Novatos · {confirmedPeople.filter((person) => person.newcomer).length}
                      </p>
                      <PeopleList
                        people={confirmedPeople.filter((person) => person.newcomer)}
                        onSelect={setSelectedPerson}
                      />
                    </div>
                  )}
                </div>
              )}
            </>
          ) : (
            <div className="flex min-h-11 items-center gap-2.5 px-5 py-3 text-sm font-bold text-foreground/80">
              <Users aria-hidden className="h-4 w-4 text-muted-foreground" />
              Confirmados · {countLabel(confirmedPeople.length, view.capacity)}
            </div>
          )}
        </div>
      )}

      {view.guidance && (
        <div className={cn(view.confirmationAccess === "none" && "mt-3.5")}>
          <Disclosure
            icon={BookOpen}
            label="Orientações"
            open={openSection === "guidance"}
            onToggle={() => toggle("guidance")}
          >
            <ul className="space-y-1.5">
              {view.guidance.map((item) => (
                <li key={item} className="flex gap-2 text-sm leading-relaxed text-muted-foreground">
                  <span
                    aria-hidden
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary/60"
                  />
                  {item}
                </li>
              ))}
            </ul>
          </Disclosure>
        </div>
      )}

      {view.contacts && (
        <Disclosure
          icon={Phone}
          label="Contatos da organização"
          open={openSection === "contacts"}
          onToggle={() => toggle("contacts")}
        >
          <ul className="space-y-3">
            {view.contacts.map((contact) => (
              <li key={contact.name}>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() =>
                    setSelectedPerson({ ...contact, initials: initials(contact.name) })
                  }
                  className="tap-target h-auto w-full justify-start gap-3 rounded-xl p-1 text-left hover:bg-secondary/60"
                  aria-label={`Abrir perfil de ${contact.name}`}
                >
                  {contact.photo === "lucia" ? (
                    <img
                      src={luciaPhoto}
                      alt=""
                      loading="lazy"
                      width={512}
                      height={512}
                      className="h-10 w-10 shrink-0 rounded-full object-cover"
                    />
                  ) : (
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-secondary text-sm font-extrabold text-secondary-foreground">
                      {initials(contact.name)}
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold text-foreground">
                      {contact.name}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {contact.role} · {contact.phone}
                    </span>
                  </span>
                </Button>
              </li>
            ))}
          </ul>
        </Disclosure>
      )}

      {editing ? (
        <div className="animate-in fade-in slide-in-from-top-1 space-y-2 border-t border-border/70 px-5 py-4 duration-200">
          <Button
            type="button"
            variant="ghost"
            onClick={() => setSettingsOpen(true)}
            className="h-11 w-full gap-2 rounded-xl bg-secondary font-bold text-secondary-foreground hover:bg-secondary/80"
          >
            <SlidersHorizontal aria-hidden className="h-4 w-4" /> Mais configurações
          </Button>
          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => onCancelEdit?.()}
              className="h-11 rounded-xl font-bold"
            >
              Cancelar
            </Button>
            <Button
              type="button"
              disabled={!draft.title.trim() || !draft.location.trim()}
              onClick={() =>
                onSave?.({ ...draft, title: draft.title.trim(), location: draft.location.trim() })
              }
              className="h-11 rounded-xl font-bold"
            >
              Salvar alterações
            </Button>
          </div>
          <EventSettingsSheet
            open={settingsOpen}
            onOpenChange={setSettingsOpen}
            draft={draft}
            onChange={patch}
          />
        </div>
      ) : (
        <div className={cn((view.guidance || view.contacts) && "h-1")} />
      )}
      <PersonProfileSheet
        person={selectedPerson}
        onOpenChange={(open) => !open && setSelectedPerson(null)}
      />
    </article>
  );
}

function PeopleList({
  people,
  onSelect,
}: {
  people: CommunityEvent["confirmedPeople"];
  onSelect: (person: PersonProfile) => void;
}) {
  return (
    <ul className="space-y-3">
      {people.map((person) => (
        <li key={person.name}>
          <Button
            type="button"
            variant="ghost"
            onClick={() => onSelect(person)}
            className="tap-target h-auto w-full justify-start gap-3 rounded-xl p-1 text-left hover:bg-secondary/60"
            aria-label={`Abrir perfil de ${person.name}`}
          >
            {person.photo === "lucia" ? (
              <img
                src={luciaPhoto}
                alt=""
                loading="lazy"
                width={512}
                height={512}
                className="h-10 w-10 shrink-0 rounded-full object-cover"
              />
            ) : (
              <span
                aria-hidden
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-secondary text-sm font-extrabold text-secondary-foreground"
              >
                {person.initials}
              </span>
            )}
            <span className="truncate text-sm font-bold text-foreground">{person.name}</span>
          </Button>
        </li>
      ))}
    </ul>
  );
}

function ContributionEditor({
  value,
  onChange,
}: {
  value: CommunityEvent["contribution"];
  onChange: (value: CommunityEvent["contribution"]) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <HandCoins aria-hidden className="h-4 w-4 shrink-0 text-foreground/80" />
      <Select
        value={value.kind}
        onValueChange={(kind) =>
          onChange(
            kind === "valor"
              ? { kind: "valor", label: value.kind === "valor" ? value.label : "" }
              : { kind: kind as "gratuito" | "voluntario" },
          )
        }
      >
        <SelectTrigger
          aria-label="Contribuição"
          className="h-10 w-auto min-w-36 rounded-xl bg-background text-sm font-semibold"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="gratuito">Gratuito</SelectItem>
          <SelectItem value="voluntario">Voluntária</SelectItem>
          <SelectItem value="valor">Valor</SelectItem>
        </SelectContent>
      </Select>
      {value.kind === "valor" && (
        <Input
          aria-label="Valor da contribuição"
          placeholder="R$ 25 por pessoa"
          maxLength={40}
          value={value.label}
          onChange={(e) => onChange({ kind: "valor", label: e.target.value })}
          className="h-10 min-w-0 flex-1 rounded-xl bg-background text-sm"
        />
      )}
    </div>
  );
}
