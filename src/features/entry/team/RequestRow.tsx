import { ChevronRight } from "lucide-react";
import { requestStage } from "@/domain/entry";
import { findPerson } from "@/domain/people";
import type { EntryRequest } from "@/domain/types";
import { stageText } from "@/features/entry/stage-texts";
import { StageBadge } from "@/features/entry/team/StageBadge";
import { ways } from "@/features/entry/ways";
import { PersonAvatar } from "@/features/people/PersonAvatar";
import { useApp, useNewcomerWords, useTalkWords } from "@/store/hooks";

/** Someone who asked to enter, with the situation of the request. */
export function RequestRow({
  request,
  brief,
  showWay,
  onOpen,
}: {
  request: EntryRequest;
  /** Under its own talk: the date is already in sight. */
  brief?: boolean;
  /** Among people who came by different ways. */
  showWay?: boolean;
  onOpen: () => void;
}) {
  const data = useApp();
  const t = useTalkWords();
  const newcomer = useNewcomerWords();
  const talk = data.talks.find((x) => x.id === request.talkId);
  const stage = requestStage(request, data, data.now);
  const text = stageText(stage, request, talk, t, newcomer);
  const photo = findPerson(data.people, request.personId)?.photo ?? request.profile?.photo;
  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex min-h-14 w-full items-center gap-3 rounded-xl px-2 py-1.5 text-left hover:bg-secondary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <PersonAvatar person={{ name: request.name, photo }} />
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold">{request.name}</span>
        {!brief && (
          <span className="block text-xs text-muted-foreground">
            {showWay && `${ways[request.kind].came} · `}
            {text.detail}
          </span>
        )}
      </span>
      {!(brief && stage === "scheduled") && <StageBadge tone={text.tone}>{text.badge}</StageBadge>}
      <ChevronRight aria-hidden className="h-4 w-4 shrink-0 text-muted-foreground" />
    </button>
  );
}
