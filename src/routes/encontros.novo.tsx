import { createFileRoute } from "@tanstack/react-router";
import { NewEventPage } from "@/features/events/NewEventPage";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/encontros/novo")({
  /** `copia`: event to copy. `modelo`: template to start from. */
  validateSearch: (search: Record<string, unknown>): { copia?: string; modelo?: string } => ({
    ...(typeof search["copia"] === "string" && { copia: search["copia"] }),
    ...(typeof search["modelo"] === "string" && { modelo: search["modelo"] }),
  }),
  head: () =>
    pageHead({
      title: "Criar encontro · Comunidade Vila Serena",
      description: "Um novo encontro na agenda.",
      hidden: true,
    }),
  component: Page,
});

function Page() {
  const { copia, modelo } = Route.useSearch();
  return <NewEventPage key={`${copia} ${modelo}`} copyOf={copia} template={modelo} />;
}
