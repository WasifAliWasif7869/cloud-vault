"use client";
import "@vidstack/react/player/styles/default/theme.css";
import "@vidstack/react/player/styles/default/layouts/video.css";
import { MediaPlayer, MediaProvider, Track } from "@vidstack/react";
import {
  defaultLayoutIcons,
  DefaultVideoLayout,
} from "@vidstack/react/player/layouts/default";

import { PlayableDocument } from "../../types/documents";
import StoryboardTimeSlider from "./components/storyboard-time-slider";
import { configureHlsProvider, videoSource } from "./lib/hls-provider";
import { useStoryboardThumbnails } from "./lib/use-storyboard-thumbnails";

export default function VideoPlayer({
  document,
}: {
  document: PlayableDocument;
}) {
  const thumbnails = useStoryboardThumbnails(document.meta.storyboard);
  const captions = document.meta.captions ?? [];

  return (
    <div className="flex min-h-0 grow">
      <MediaPlayer
        className="aspect-auto [&_video]:h-full"
        title={document.name}
        src={videoSource(document)}
        crossOrigin="use-credentials"
        currentTime={document.startTime}
        onProviderChange={configureHlsProvider}
      >
        <MediaProvider>
          {captions.map((caption) => (
            <Track
              key={caption.src}
              src={caption.src}
              kind="subtitles"
              type="vtt"
              label={caption.label}
              language={caption.language ?? undefined}
              default={caption.isForced}
            />
          ))}
        </MediaProvider>
        <DefaultVideoLayout
          thumbnails={thumbnails}
          icons={defaultLayoutIcons}
          slots={{ timeSlider: <StoryboardTimeSlider /> }}
        />
      </MediaPlayer>
    </div>
  );
}
