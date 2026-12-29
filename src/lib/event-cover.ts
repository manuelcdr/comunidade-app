import breadCover from "@/assets/event-bread-workshop.jpg";
import musicCover from "@/assets/event-youth-music.jpg";
const covers: Record<string, string> = { bread: breadCover, music: musicCover };
export function eventCoverSource(cover: string) {
  return covers[cover] ?? cover;
}
