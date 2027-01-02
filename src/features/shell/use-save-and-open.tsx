import { useState } from "react";
import { useNavigate, type LinkProps } from "@tanstack/react-router";
import { Confirm } from "@/components/Confirm";

type Target = Pick<LinkProps, "to" | "params">;

/**
 * Shortcut from a form to another page. What was changed and not saved is saved on the way, after
 * asking: turning something on and going straight to set it up is the usual path.
 */
export function useSaveAndOpen(
  dirty: boolean,
  /** False when something is missing. */ save: () => boolean,
) {
  const navigate = useNavigate();
  const [target, setTarget] = useState<Target | null>(null);
  const go = (to: Target) => void navigate({ ...to, ignoreBlocker: true });
  const question = (
    <Confirm
      open={target !== null}
      title="Salvar antes de abrir?"
      body="Você mudou algo aqui e ainda não salvou."
      action="Salvar e abrir"
      keep="Continuar aqui"
      onCancel={() => setTarget(null)}
      onConfirm={() => {
        setTarget(null);
        if (target && save()) go(target);
      }}
    />
  );
  return { open: (to: Target) => (dirty ? setTarget(to) : go(to)), question };
}
