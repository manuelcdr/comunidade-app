import { useState } from "react";
import { needsAttention, requestStage, type RequestStage } from "@/domain/entry";
import { digits } from "@/domain/people";
import { capitalize, plain } from "@/domain/text";
import type { EntryRequest } from "@/domain/types";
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
export function RequestList({ onOpen }: { onOpen: (request: EntryRequest) => void }) {
  const data = useApp();
  const newcomer = useNewcomerWords();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const term = plain(search);
  const number = digits(search);
  const rows = data.requests.map((r) => ({ r, stage: requestStage(r, data, data.now) }));
  const mixed = new Set(data.requests.map((r) => r.kind)).size > 1;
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
    ["waiting", "Em andamento"],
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
        className="mx-5 mb-3 mt-4"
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
      <div className="flex-1 px-3 pb-8">
        {list.map(({ r }) => (
          <RequestRow key={r.id} request={r} showWay={mixed} onOpen={() => onOpen(r)} />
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
