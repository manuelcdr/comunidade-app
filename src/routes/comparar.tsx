import { createFileRoute } from "@tanstack/react-router";
import { ComparePage } from "@/features/demo/ComparePage";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/comparar")({
  head: () =>
    pageHead({
      title: "Comparar: cancelar presença",
      description: "Dois jeitos de cancelar a presença, lado a lado.",
      hidden: true,
    }),
  component: ComparePage,
});
