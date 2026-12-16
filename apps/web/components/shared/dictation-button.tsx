"use client";

import { InputGroupButton } from "@cloudvault/ui/components/input-group";
import { useDictation } from "@/hooks/use-dictation";
import { useGetProfile } from "@/hooks/use-get-profile";
import { useFeatureFlags } from "@/hooks/use-public-settings";
import { MicIcon, SquareIcon } from "lucide-react";
import Loader from "./loader";
import VoiceLevels from "./voice-levels";

interface DictationButtonProps {
  onTranscript: (text: string) => void;
  disabled?: boolean;
}

export default function DictationButton({
  onTranscript,
  disabled,
}: DictationButtonProps) {
  const { recording, analyser, transcribing, start, stop } =
    useDictation(onTranscript);
  const { dictation } = useFeatureFlags();
  const { data: profile } = useGetProfile();
  const label = recording
    ? "Stop dictation"
    : transcribing
      ? "Transcribing"
      : "Dictate";

  if (!dictation || profile?.user.limits.dictationsPerDay === 0) return null;

  return (
    <>
      {analyser ? <VoiceLevels analyser={analyser} /> : null}
      {transcribing ? (
        <span
          aria-hidden="true"
          className="animate-pulse text-xs text-muted-foreground motion-reduce:animate-none"
        >
          Transcribing…
        </span>
      ) : null}
      <InputGroupButton
        type="button"
        size="icon-sm"
        aria-label={label}
        aria-pressed={recording}
        title={label}
        disabled={disabled || transcribing}
        data-recording={recording || undefined}
        className="data-recording:bg-destructive/10 data-recording:text-destructive-text"
        onClick={recording ? stop : start}
      >
        {transcribing ? (
          <Loader className="grow-0" />
        ) : recording ? (
          <SquareIcon className="animate-pulse fill-current" />
        ) : (
          <MicIcon />
        )}
      </InputGroupButton>
      <span role="status" className="sr-only">
        {recording ? "Listening" : transcribing ? "Transcribing" : ""}
      </span>
    </>
  );
}
