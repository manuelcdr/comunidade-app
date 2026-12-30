import { initialsOf } from "@/domain/people";
import { photoSource } from "@/lib/pictures";

/** Large square photo, to recognize the person. */
export function ProfilePhoto({ name, photo }: { name: string; photo?: string | undefined }) {
  return photo ? (
    <img
      src={photoSource(photo)}
      alt={`Foto de ${name}`}
      className="mx-auto mb-3 h-44 w-44 rounded-2xl object-cover ring-4 ring-secondary"
    />
  ) : (
    <span
      aria-hidden
      className="mx-auto mb-3 grid h-44 w-44 place-items-center rounded-2xl bg-secondary font-display text-3xl font-semibold text-secondary-foreground ring-4 ring-card"
    >
      {initialsOf(name)}
    </span>
  );
}
