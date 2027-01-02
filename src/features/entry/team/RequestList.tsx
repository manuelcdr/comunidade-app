import { useState } from "react";
import { arrivalGroup, needsAttention, requestStage, type RequestStage } from "@/domain/entry";
import { digits } from "@/domain/people";
import { plain } from "@/domain/text";
import type { EntryRequest, GroupId } from "@/domain/types";
import { FilterChips } from "@/components/FilterChips";
import { SearchField } from "@/components/SearchField";
import { RequestRow } from "@/features/entry/team/RequestRow";
import { useApp } from "@/store/hooks";

const inFilter = {
  waiting: ["deciding", "reschedule", "scheduled"],
  member: ["member"],
  declined: ["declined"],
} satisfies Record<string, RequestStage[]>;

/** Besides the situations, each group where whoever entered still is. */
type Filter = "all" | keyof typeof inFilter | `group:${GroupId}`;

/** Every request ever made, including the ones of people who take part for years. */
export function RequestList({ onOpen }: { onOpen: (request: EntryRequest) => void }) {
  const data = useApp();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const term = plain(search);
  const number = digits(search);
  const rows = data.requests.map((r) => ({
    r,
    stage: requestStage(r, data, data.now),
    group: arrivalGroup(r, data),
  }));
  const mixed = new Set(data.requests.map((r) => r.way)).size > 1;
  const fits = (key: Filter, { stage, group }: (typeof rows)[number]) =>
    key === "all" ||
    (key in inFilter
      ? (inFilter[key as keyof typeof inFilter] as RequestStage[]).includes(stage)
      : key === `group:${group?.id}`);
  const list = rows
    .filter(
      (row) =>
        fits(filter, row) &&
        (plain(row.r.name).includes(term) ||
          (number.length >= 3 && digits(row.r.phone).includes(number))),
    )
    // What waits for the team first; then the most recent.
    .sort(
      (a, b) =>
        Number(needsAttention(b.stage)) - Number(needsAttention(a.stage)) ||
        b.r.at.getTime() - a.r.at.getTime(),
    );
  const arrived = new Map(rows.flatMap(({ group }) => (group ? [[group.id, group.name]] : [])));
  const options: [Filter, string][] = [
    ["all", "Todos"],
    ["waiting", "Em andamento"],
    ...[...arrived].map(([id, name]): [Filter, string] => [`group:${id}`, name]),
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
        options={options.filter(([key]) => key === "all" || rows.some((row) => fits(key, row)))}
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
