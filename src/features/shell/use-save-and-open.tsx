import { useState } from "react";
import { useNavigate, type LinkProps } from "@tanstack/react-router";
import { Confirm } from "@/components/Confirm";

type Target = Pick<LinkProps, "to" | "params" | "search">;

/**
 * Shortcut from a form to another page. What was changed and not saved is saved on the way, after
 * asking: turning something on and going straight to set it up is the usual path.
 */
export function useSaveAndOpen(
  dirty: boolean,
  /**
   * False when something is missing. Something new answers with its own address, which takes the
   * place of the empty form: going back finds what was saved.
   */
  save: () => boolean | { own: Target },
) {
  const navigate = useNavigate();
  /** Kept as a question, because the target may need what saving creates. */
  const [asked, setAsked] = useState<{ target: () => Target } | null>(null);
  const go = (to: Target) => navigate({ ...to, ignoreBlocker: true });
  const question = (
    <Confirm
      open={asked !== null}
      title="Salvar antes de abrir?"
      body="Você mudou algo aqui e ainda não salvou."
      action="Salvar e abrir"
      keep="Continuar aqui"
      onCancel={() => setAsked(null)}
      onConfirm={() => {
        setAsked(null);
        const saved = asked && save();
        if (!saved) return;
        void (async () => {
          if (saved !== true) await navigate({ ...saved.own, replace: true, ignoreBlocker: true });
          await go(asked.target());
        })();
      }}
    />
  );
  return {
    open: (to: Target | (() => Target)) => {
      const target = typeof to === "function" ? to : () => to;
      if (dirty) setAsked({ target });
      else void go(target());
    },
    question,
  };
}
