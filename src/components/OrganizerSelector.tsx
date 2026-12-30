import { useState } from "react";
import { ArrowLeft, RotateCcw, Search, UserPlus, X } from "lucide-react";
import type { EventContact, Person } from "@/data/community";
import { PersonAvatar } from "@/components/PersonAvatar";
import { CheckMark, Confirm, SheetFooter } from "@/components/sheet-parts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useApp } from "@/lib/app-store";
import { personKey, searchPeople, toContact } from "@/lib/people";

/** Compact summary shown inside the event form. */
export function OrganizerSelector({
  selected,
  onChange,
  defaults,
  personalized,
  suggestionLabel,
  onOpenPicker,
}: {
  selected: EventContact[];
  onChange: (contacts: EventContact[], personalized: boolean) => void;
  defaults: EventContact[];
  personalized: boolean;
  /** "Usar os responsáveis do grupo", "Usar os do modelo"… */
  suggestionLabel: string;
  onOpenPicker: () => void;
}) {
  const [restoreOpen, setRestoreOpen] = useState(false);
  const restore = () =>
    onChange(
      defaults.map((person) => ({ ...person })),
      false,
    );
  const differs = selected.map(personKey).sort().join() !== defaults.map(personKey).sort().join();
  return (
    <section className="space-y-3" aria-labelledby="organizers-heading">
      <h3 id="organizers-heading" className="text-sm font-bold">
        Organizadores
      </h3>
      {selected.length > 0 && (
        <div className="flex flex-wrap gap-1.5" aria-label="Organizadores selecionados">
          {selected.map((person) => (
            <div
              key={personKey(person)}
              className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-secondary py-0.5 pl-1 text-sm text-secondary-foreground"
            >
              <PersonAvatar person={person} size="xs" className={person.photo ? "" : "bg-card"} />
              <span className="min-w-0 truncate">{person.name}</span>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="relative h-8 w-8 shrink-0 rounded-full after:absolute after:-inset-1.5 after:content-['']"
                aria-label={`Remover ${person.name}`}
                title={`Remover ${person.name}`}
                onClick={() =>
                  onChange(
                    selected.filter((other) => personKey(other) !== personKey(person)),
                    true,
                  )
                }
              >
                <X className="h-3.5 w-3.5" />
              </Button>
            </div>
          ))}
        </div>
      )}
      <Button
        type="button"
        variant="secondary"
        className="h-11 w-full rounded-xl"
        onClick={onOpenPicker}
      >
        <UserPlus className="h-4 w-4" aria-hidden />
        Adicionar ou alterar organizadores
      </Button>
      {differs && defaults.length > 0 && (
        <Button
          type="button"
          variant="ghost"
          className="min-h-11 max-w-full justify-start whitespace-normal rounded-xl px-2 text-muted-foreground"
          onClick={() => {
            if (personalized) setRestoreOpen(true);
            else restore();
          }}
        >
          <RotateCcw className="h-4 w-4 shrink-0" />
          {suggestionLabel}
        </Button>
      )}
      <Confirm
        open={restoreOpen}
        title="Trocar os organizadores?"
        body="A seleção atual será substituída pelos sugeridos."
        action="Trocar"
        keep="Manter seleção"
        onCancel={() => setRestoreOpen(false)}
        onConfirm={() => {
          setRestoreOpen(false);
          restore();
        }}
      />
    </section>
  );
}

/** Full-height inner view of the same sheet for choosing people. */
export function OrganizerPicker({
  selected,
  onChange,
  onDone,
  onBack = onDone,
  title = "Selecionar organizadores",
  subtitle,
  people,
  backLabel = "Voltar ao formulário",
  emptyText = "Nenhuma pessoa encontrada.",
}: {
  selected: EventContact[];
  onChange: (contacts: EventContact[], personalized: boolean) => void;
  onDone: () => void;
  /** Leaves without applying; by default the arrow does the same as "Concluir". */
  onBack?: () => void;
  title?: string;
  subtitle?: string;
  /** Who may be chosen; every active person by default. */
  people?: Person[];
  backLabel?: string;
  emptyText?: string;
}) {
  const [search, setSearch] = useState("");
  const directory = useApp().people;
  const results = searchPeople(people ?? directory.filter((p) => p.active), search).sort((a, b) =>
    a.name.localeCompare(b.name, "pt-BR"),
  );
  return (
    <div className="flex min-h-0 flex-1 flex-col animate-in fade-in slide-in-from-right-4 duration-200">
      <div className="flex shrink-0 items-center gap-2 px-3 pb-2">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-11 w-11 shrink-0"
          aria-label={backLabel}
          onClick={onBack}
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="min-w-0 flex-1">
          {subtitle && (
            <p className="truncate text-xs font-bold uppercase tracking-wide text-muted-foreground">
              {subtitle}
            </p>
          )}
          <p className="font-display text-xl font-semibold leading-tight">{title}</p>
          <p className="text-sm text-muted-foreground">
            {selected.length} {selected.length === 1 ? "selecionado" : "selecionados"}
          </p>
        </div>
      </div>
      <div className="relative shrink-0 px-5 pb-3">
        <Search
          className="pointer-events-none absolute left-8 top-1/2 h-4 w-4 -translate-y-[calc(50%+6px)] text-muted-foreground"
          aria-hidden
        />
        <Input
          aria-label="Buscar por nome ou telefone"
          placeholder="Buscar por nome ou telefone"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="h-11 rounded-xl bg-card pl-9 text-base md:text-base"
        />
      </div>
      <p className="sr-only" role="status">
        {results.length} pessoas encontradas. {selected.length} selecionadas.
      </p>
      <div
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain border-t border-border"
        data-vaul-no-drag
        aria-label="Pessoas cadastradas"
      >
        {!results.length && (
          <p role="status" className="p-5 text-sm text-muted-foreground">
            {search ? "Nenhuma pessoa encontrada." : emptyText}
          </p>
        )}
        {results.map((person) => {
          const checked = selected.some((other) => personKey(other) === personKey(person));
          return (
            <Button
              key={person.personId}
              type="button"
              variant="ghost"
              aria-pressed={checked}
              aria-label={`${person.name}, ${person.role}`}
              className="h-auto min-h-16 w-full justify-start gap-3 rounded-none px-5 py-2 text-left"
              onClick={() =>
                onChange(
                  checked
                    ? selected.filter((other) => personKey(other) !== personKey(person))
                    : [...selected, toContact(person)],
                  true,
                )
              }
            >
              <PersonAvatar person={person} />
              <span className="min-w-0 flex-1 whitespace-normal">
                <span className="block text-sm font-semibold">{person.name}</span>
                <span className="block text-xs font-normal text-muted-foreground">
                  {person.role}
                </span>
              </span>
              <CheckMark on={checked} />
            </Button>
          );
        })}
      </div>
      <SheetFooter>
        <Button type="button" className="h-11 w-full rounded-xl font-bold" onClick={onDone}>
          Concluir ({selected.length})
        </Button>
      </SheetFooter>
    </div>
  );
}
