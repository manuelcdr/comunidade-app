import { initialsOf } from "@/domain/people";
import { photoSource } from "@/lib/pictures";
import { cn } from "@/lib/utils";

const sizes = {
  xs: "h-6 w-6 text-[10px]",
  md: "h-10 w-10 text-sm",
};

/** Round picture for lists and chips; initials when there is no photo. */
export function PersonAvatar({
  person,
  size = "md",
  className,
}: {
  person: { name: string; initials?: string | undefined; photo?: string | undefined };
  size?: keyof typeof sizes;
  className?: string;
}) {
  return person.photo ? (
    <img
      src={photoSource(person.photo)}
      alt=""
      loading="lazy"
      className={cn("shrink-0 rounded-full object-cover", sizes[size], className)}
    />
  ) : (
    <span
      aria-hidden
      className={cn(
        "grid shrink-0 place-items-center rounded-full bg-secondary font-extrabold text-secondary-foreground",
        sizes[size],
        className,
      )}
    >
      {person.initials ?? initialsOf(person.name)}
    </span>
  );
}
