"use client";

import { useOpenDocument } from "@/features/my-files/hooks/use-open-document";
import {
  FileTextIcon,
  ImageIcon,
  PlayIcon,
  TextCursorInputIcon,
} from "lucide-react";
import { formatClockTime } from "@/lib/format";
import {
  isSeekable,
  type SearchMatch,
  type SearchResult,
} from "../lib/smart-search";

const describe = (match: SearchMatch) => {
  if (match.source === "name") return "File name matches your search";
  if (match.source === "visual") {
    return match.kind === "keyframe"
      ? "A scene looks like this"
      : "The image looks like this";
  }
  if (match.kind === "transcript") return "Said in the audio";
  if (match.kind === "caption") return "Seen in the image";
  if (match.kind === "scene") return "Happens in the video";
  if (match.kind === "summary") return "Matches the video's summary";
  if (match.page) return `Found on page ${match.page}`;
  if (match.startLine) {
    return match.endLine && match.endLine !== match.startLine
      ? `Found in lines ${match.startLine}–${match.endLine}`
      : `Found on line ${match.startLine}`;
  }
  if (match.heading) return `Found under “${match.heading}”`;
  return "Found in the content";
};

const SOURCE_ICON = {
  name: TextCursorInputIcon,
  text: FileTextIcon,
  visual: ImageIcon,
};

export default function MatchReason({
  result,
  match,
}: {
  result: SearchResult;
  match: SearchMatch;
}) {
  const openDocument = useOpenDocument();
  const Icon = SOURCE_ICON[match.source];
  const seekable = isSeekable(result, match);

  return (
    <li className="flex items-start gap-2 text-xs">
      <Icon className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
      <div className="flex min-w-0 flex-col gap-0.5">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="text-foreground">{describe(match)}</span>
          {seekable && match.timestamp !== undefined ? (
            <button
              type="button"
              className="inline-flex items-center gap-1 rounded-md bg-primary/15 px-1.5 py-0.5 font-medium tabular-nums text-primary-text transition-colors duration-(--duration-fast) ease-out-quad hover:bg-primary/25 focus-visible:outline-2 focus-visible:outline-ring"
              aria-label={`Play ${result.name} from ${formatClockTime(match.timestamp)}`}
              onClick={(event) => {
                event.stopPropagation();
                openDocument(result, { startTime: match.timestamp });
              }}
            >
              <PlayIcon className="size-3" />
              {formatClockTime(match.timestamp)}
            </button>
          ) : null}
        </div>
        {match.text ? (
          <p className="line-clamp-2 text-muted-foreground">
            “{match.text.trim()}”
          </p>
        ) : null}
      </div>
    </li>
  );
}
