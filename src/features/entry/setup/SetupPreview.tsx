import { ArrowLeft } from "lucide-react";
import type { EntryConfig, EntryKind } from "@/domain/types";
import { useCloseOnBack } from "@/components/use-close-on-back";
import { Button } from "@/components/ui/button";
import { EntryFlow } from "@/features/entry/public/EntryFlow";

/** The public page as it is being set up, in place of the settings. */
export function SetupPreview({
  kind,
  config,
  step,
  onStep,
}: {
  kind: EntryKind;
  config: EntryConfig;
  step: number;
  /** null closes it. */
  onStep: (step: number | null) => void;
}) {
  const close = () => onStep(null);
  useCloseOnBack(true, close);
  return (
    <div className="flex h-dvh flex-col">
      <div className="flex min-h-16 shrink-0 items-center gap-2 border-b border-border px-2 py-2">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-11 w-11 shrink-0 rounded-full"
          aria-label="Voltar à configuração"
          onClick={close}
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <p className="font-display text-xl font-semibold leading-tight">Como vai ficar</p>
          <p className="text-sm text-muted-foreground">Passeie à vontade: nada é enviado.</p>
        </div>
      </div>
      <EntryFlow kind={kind} config={config} step={step} onStep={onStep} preview />
    </div>
  );
}
