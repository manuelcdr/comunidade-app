import { useEffect, useRef, useState } from "react";

const HOLD_MS = 1000;

function haptic(ms = 35) {
  if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate(ms);
}

function HoldToCancelButton({ onCancel }: { onCancel: () => void }) {
  const [progress, setProgress] = useState(0);
  const [hint, setHint] = useState(false);
  const frame = useRef<number | null>(null);
  const start = useRef(0);
  const hintTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (frame.current) cancelAnimationFrame(frame.current);
      if (hintTimer.current) clearTimeout(hintTimer.current);
    },
    [],
  );

  const begin = () => {
    if (frame.current) return;
    start.current = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start.current) / HOLD_MS);
      setProgress(p);
      if (p >= 1) {
        frame.current = null;
        haptic(60);
        setProgress(0);
        onCancel();
        return;
      }
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  };

  const release = () => {
    if (!frame.current) return;
    cancelAnimationFrame(frame.current);
    frame.current = null;
    if (performance.now() - start.current < 350) {
      setHint(true);
      if (hintTimer.current) clearTimeout(hintTimer.current);
      hintTimer.current = setTimeout(() => setHint(false), 1600);
    }
    setProgress(0);
  };

  const holding = progress > 0;

  return (
    <button
      type="button"
      aria-label="Presença confirmada. Segure por 1 segundo para cancelar"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture?.(e.pointerId);
        begin();
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => {
        if ((e.key === " " || e.key === "Enter") && !e.repeat) {
          e.preventDefault();
          begin();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === " " || e.key === "Enter") release();
      }}
      style={{ touchAction: "pan-y", WebkitTouchCallout: "none" }}
      className="tap-target relative h-11 w-full select-none overflow-hidden rounded-xl bg-accent px-4 text-base font-bold text-accent-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      <span
        aria-hidden
        className="absolute inset-y-0 left-0 bg-foreground/25"
        style={{
          width: `${progress * 100}%`,
          transition: holding ? "none" : "width 200ms ease-out",
        }}
      />
      <span className="relative flex items-center justify-center gap-2.5">
        <span
          aria-hidden
          className="grid h-5 w-5 shrink-0 place-items-center rounded-md bg-accent-foreground text-accent animate-in zoom-in-50 duration-200"
        >
          <Check className="h-3.5 w-3.5" strokeWidth={3.5} />
        </span>
        <span aria-live="polite">
          {holding
            ? "Segure para cancelar…"
            : hint
              ? "Segure 1s para cancelar"
              : "Presença confirmada"}
        </span>
      </span>
    </button>
  );
}
import {
  Ban,
  BookOpen,
  Check,
  ChevronDown,
  Clock,
  Gift,
  HandCoins,
  HandHeart,
  Lock,
  Hourglass,
  MapPin,
  Phone,
  Copy,
  BookmarkPlus,
  Pencil,
  UserCheck,
  Users,
} from "lucide-react";
import type { CommunityEvent } from "@/data/community";
import { groups, presenceState } from "@/data/community";
import { cn } from "@/lib/utils";
import { colorText } from "@/lib/group-presentation";
import { SymbolGlyph } from "@/components/SymbolGlyph";
import { useGroupStore } from "@/lib/group-store";
import { Button } from "@/components/ui/button";
import { AdminMenu } from "@/components/AdminMenu";
import { PersonProfileSheet, type PersonProfile } from "@/components/PersonProfileSheet";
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

export function EventCard({
  event,
  onConfirm,
  onCancel,
  onEdit,
  onCopy,
  onSaveTemplate,
}: {
  event: CommunityEvent;
  onConfirm: (id: string) => void;
  onCancel: (id: string) => void;
  onEdit: (id: string) => void;
  onCopy?: ((id: string) => void) | undefined;
  onSaveTemplate?: ((id: string) => void) | undefined;
}) {
  const view = event;
  const state = presenceState(view);

  const [openSection, setOpenSection] = useState<"guidance" | "contacts" | null>(null);
  const [peopleOpen, setPeopleOpen] = useState(false);
  const [selectedPerson, setSelectedPerson] = useState<PersonProfile | null>(null);

  const group = useGroupStore().groups[view.groupId];
  const canceled = state === "canceled";
  const confirmedPeople = view.confirmedPeople ?? [];
  const toggle = (section: "guidance" | "contacts") =>
    setOpenSection((cur) => (cur === section ? null : section));

  return (
    <article
      className={cn(
        "overflow-hidden rounded-2xl border border-border/80 bg-card shadow-[0_1px_3px_oklch(0.4_0.05_60/0.1),0_4px_14px_-6px_oklch(0.4_0.05_60/0.14)]",
      )}
    >
      {view.cover && (
        <div className="relative">
          <img
            src={coverOf(view.cover).src}
            alt={coverOf(view.cover).alt}
            loading="lazy"
            className="block h-auto w-full"
          />
        </div>
      )}
      <div className="px-5 pt-4">
        <div className="flex min-h-11 items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 font-display text-lg font-semibold text-foreground">
            <Clock aria-hidden className="h-5 w-5 text-muted-foreground" />
            {view.date.toLocaleTimeString("pt-BR", {
              hour: "2-digit",
              minute: "2-digit",
              timeZone: "America/Sao_Paulo",
            })}
          </span>
          {view.canEdit && (
            <AdminMenu
              label={`Gerenciar ${event.title}`}
              items={[
                { label: "Editar encontro", icon: Pencil, onSelect: () => onEdit(view.id) },
                { label: "Copiar encontro", icon: Copy, onSelect: () => onCopy?.(view.id) },
                ...(onSaveTemplate
                  ? [
                      {
                        label: "Salvar como modelo",
                        icon: BookmarkPlus,
                        onSelect: () => onSaveTemplate(view.id),
                      },
                    ]
                  : []),
                { label: "Gerenciar presença", icon: UserCheck },
              ]}
            />
          )}
        </div>

        <h3 className="mt-1 flex items-start gap-2 font-display text-xl font-semibold leading-snug tracking-tight">
          <SymbolGlyph
            symbol={view.symbol ?? group.icon}
            label={group.name}
            className={cn("mt-1 h-5 w-5 shrink-0 text-xl", colorText[view.color ?? group.color])}
          />
          <span>{view.title}</span>
        </h3>

        <div className="mt-2.5 space-y-1.5">
          {view.location?.trim() && (
            <p className="flex items-start gap-2 text-sm font-semibold text-foreground/80">
              <MapPin aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{view.location}</span>
            </p>
          )}
          {!canceled && <ContributionLine event={view} />}
        </div>
      </div>

      <div className="px-5 pt-3.5">
        {canceled ? (
          <div className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-destructive/12 px-4 text-sm font-bold text-destructive">
            <Ban aria-hidden className="h-4 w-4 shrink-0" />
            <span>Encontro cancelado</span>
          </div>
        ) : state === "confirmed" ? (
          <HoldToCancelButton onCancel={() => onCancel(view.id)} />
        ) : state === "open" ? (
          <Button
            type="button"
            onClick={() => {
              haptic();
              onConfirm(view.id);
            }}
            className="tap-target h-11 w-full gap-2.5 rounded-xl px-4 text-base font-bold active:scale-[0.98]"
          >
            <span
              aria-hidden
              className="h-5 w-5 shrink-0 rounded-md border-2 border-current opacity-90"
            />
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
                      {contact.role}
                    </span>
                  </span>
                </Button>
              </li>
            ))}
          </ul>
        </Disclosure>
      )}

      <div className={cn((view.guidance || view.contacts) && "h-1")} />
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
