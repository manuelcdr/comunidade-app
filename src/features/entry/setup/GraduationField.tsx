import { fieldLabel } from "@/components/field-styles";
import { SegmentedControl } from "@/components/SegmentedControl";
import { Stepper } from "@/components/Stepper";
import { useWords } from "@/store/hooks";

/** When someone stops being a newcomer: after some events or only by hand (0). */
export function GraduationField({
  newcomer,
  value,
  onChange,
}: {
  newcomer: string;
  value: number;
  onChange: (value: number) => void;
}) {
  const w = useWords();
  const label = `Quando deixa de ser ${newcomer}`;
  return (
    <div>
      <span className={fieldLabel}>{label}</span>
      <SegmentedControl
        label={label}
        className="mt-1.5"
        options={[
          { value: "auto", label: `Depois de ${w.many}` },
          { value: "manual", label: "À mão" },
        ]}
        value={value ? "auto" : "manual"}
        onChange={(v) => onChange(v === "auto" ? 1 : 0)}
      />
      {value > 0 ? (
        <div className="mt-2 flex items-center justify-between gap-3">
          <span className="text-sm">Quant{w.o}s, contando no dia seguinte</span>
          <Stepper label={`Quant${w.o}s ${w.many}`} value={value} onChange={onChange} />
        </div>
      ) : (
        <p className="mt-1.5 text-sm text-muted-foreground">
          Quem cadastra pessoas desmarca no cadastro.
        </p>
      )}
    </div>
  );
}
