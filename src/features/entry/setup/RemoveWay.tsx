import { useState } from "react";
import { toast } from "sonner";
import { isWaiting } from "@/domain/entry";
import { countText } from "@/domain/text";
import type { EntryWay } from "@/domain/types";
import { Confirm } from "@/components/Confirm";
import { Button } from "@/components/ui/button";
import { setupActions } from "@/store/actions/entry";
import { useApp } from "@/store/hooks";

/**
 * Takes a way in out of use for good. Who already asked to enter by it is not lost. The page of
 * the way goes back by itself when it no longer exists.
 */
export function RemoveWay({ way }: { way: EntryWay }) {
  const waiting = useApp().requests.filter((r) => r.way === way.id && isWaiting(r)).length;
  const [asking, setAsking] = useState(false);
  return (
    <>
      <Button
        type="button"
        variant="ghost"
        className="h-11 rounded-xl px-2 text-destructive hover:text-destructive"
        onClick={() => setAsking(true)}
      >
        Remover esta forma de entrar
      </Button>
      <Confirm
        open={asking}
        title={`Remover “${way.name}”?`}
        body={
          <>
            <p>O link para de funcionar, e as perguntas e os textos dela são perdidos.</p>
            {waiting > 0 && (
              <p className="font-semibold text-foreground">
                {countText(waiting, "pedido continua", "pedidos continuam")} na lista da equipe,
                esperando uma decisão.
              </p>
            )}
            <p>Para parar só por um tempo, basta desligar.</p>
          </>
        }
        action="Remover"
        danger
        onCancel={() => setAsking(false)}
        onConfirm={() => {
          setAsking(false);
          setupActions.removeWay(way.id);
          toast(`“${way.name}” removida`);
        }}
      />
    </>
  );
}
