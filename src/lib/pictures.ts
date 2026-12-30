import breadCover from "@/assets/event-bread-workshop.jpg";
import musicCover from "@/assets/event-youth-music.jpg";
import luciaPhoto from "@/assets/participant-lucia.jpg";

/** The example data names its pictures by a key; everything chosen by people is already an address. */
const photos: Record<string, string> = { lucia: luciaPhoto };
const covers: Record<string, string> = { bread: breadCover, music: musicCover };

export const photoSource = (photo: string) => photos[photo] ?? photo;
export const coverSource = (cover: string) => covers[cover] ?? cover;
