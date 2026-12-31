import { useState } from "react";
import { needsAttention, requestStage, type RequestStage } from "@/domain/entry";
import { digits } from "@/domain/people";
import { capitalize, plain } from "@/domain/text";
import type { EntryKind, EntryRequest } from "@/domain/types";
import { FilterChips } from "@/components/FilterChips";
import { SearchField } from "@/components/SearchField";
import { RequestRow } from "@/features/entry/team/RequestRow";
import { useApp, useNewcomerWords } from "@/store/hooks";

type Filter = "all" | "waiting" | "newcomer" | "member" | "declined";

const inFilter: Record<Filter, RequestStage[] | null> = {
  all: null,
  waiting: ["deciding", "reschedule", "scheduled"],
  newcomer: ["newcomer"],
  member: ["member"],
  declined: ["declined"],
};

/** Every request ever made, including the ones of people who take part for years. */
export function RequestList({
  kind,
  onOpen,
}: {
  kind: EntryKind;
  onOpen: (request: EntryRequest) => void;
}) {
  const data = useApp();
  const newcomer = useNewcomerWords();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const term = plain(search);
  const number = digits(search);
  const rows = data.requests
    .filter((r) => r.kind === kind)
    .map((r) => ({ r, stage: requestStage(r, data, data.now) }));
  const list = rows
    .filter(
      ({ r, stage }) =>
        (inFilter[filter]?.includes(stage) ?? true) &&
        (plain(r.name).includes(term) || (number.length >= 3 && digits(r.phone).includes(number))),
    )
    // What waits for the team first; then the most recent.
    .sort(
      (a, b) =>
        Number(needsAttention(b.stage)) - Number(needsAttention(a.stage)) ||
        b.r.at.getTime() - a.r.at.getTime(),
    );
  const options: [Filter, string][] = [
    ["all", "Todos"],
    ["waiting", kind === "welcome" ? "Em andamento" : "A aprovar"],
    ["newcomer", capitalize(newcomer.many)],
    ["member", "Já participam"],
    ["declined", "Agora não"],
  ];
  return (
    <>
      <SearchField
        label="Buscar por nome ou telefone"
        value={search}
        onChange={setSearch}
        className="mx-5 mb-3"
      />
      <FilterChips
        label="Filtrar pedidos"
        className="px-5 pb-3"
        options={options.filter(
          ([key]) => !inFilter[key] || rows.some(({ stage }) => inFilter[key]!.includes(stage)),
        )}
        value={filter}
        onChange={setFilter}
      />
      <div
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-6"
        data-vaul-no-drag
      >
        {list.map(({ r }) => (
          <RequestRow key={r.id} request={r} onOpen={() => onOpen(r)} />
        ))}
        {!list.length && (
          <p role="status" className="p-3 text-sm text-muted-foreground">
            {search || filter !== "all" ? "Ninguém encontrado." : "Nenhum pedido ainda."}
          </p>
        )}
      </div>
    </>
  );
}
