import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { personKey, searchPeople, toContact } from "@/domain/people";
import { byName, countText } from "@/domain/text";
import type { EventContact, Person } from "@/domain/types";
import { CheckMark } from "@/components/CheckMark";
import { SearchField } from "@/components/SearchField";
import { SheetFooter } from "@/components/SheetFooter";
import { useCloseOnBack } from "@/components/use-close-on-back";
import { Button } from "@/components/ui/button";
import { PersonAvatar } from "@/features/people/PersonAvatar";
import { useApp } from "@/store/hooks";

/** Choosing people, in place of the content of the sheet or page that called it. */
export function PeoplePicker({
  selected,
  onChange,
  onDone,
  onBack = onDone,
  title,
  subtitle,
  people,
  backLabel = "Voltar ao formulário",
  emptyText = "Nenhuma pessoa encontrada.",
}: {
  selected: EventContact[];
  onChange: (contacts: EventContact[]) => void;
  onDone: () => void;
  /** Leaves without applying; by default the arrow does the same as "Concluir". */
  onBack?: () => void;
  title: string;
  subtitle?: string;
  /** Who may be chosen; every active person by default. */
  people?: Person[];
  backLabel?: string;
  emptyText?: string;
}) {
  const [search, setSearch] = useState("");
  useCloseOnBack(true, onBack);
  const directory = useApp().people;
  const results = searchPeople(people ?? directory.filter((p) => p.active), search).sort(byName);
  return (
    <div className="flex min-h-0 flex-1 flex-col animate-in fade-in slide-in-from-right-4 duration-200">
      <div className="shrink-0 in-page:sticky in-page:top-0 in-page:z-10 in-page:border-b in-page:border-border in-page:bg-background in-page:pt-2">
        <div className="flex items-center gap-2 px-3 pb-2 typing:hidden">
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
              {countText(selected.length, "selecionado", "selecionados")}
            </p>
          </div>
        </div>
        <SearchField
          label="Buscar por nome ou telefone"
          value={search}
          onChange={setSearch}
          className="mx-5 mb-3"
        />
      </div>
      <p className="sr-only" role="status">
        {results.length} pessoas encontradas. {selected.length} selecionadas.
      </p>
      <div
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain border-t border-border in-page:overflow-visible in-page:overscroll-auto in-page:border-t-0"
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
