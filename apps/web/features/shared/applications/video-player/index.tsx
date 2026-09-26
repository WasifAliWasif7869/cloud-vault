"use client";
import "@vidstack/react/player/styles/default/theme.css";
import "@vidstack/react/player/styles/default/layouts/video.css";
import { MediaPlayer, MediaProvider } from "@vidstack/react";
import {
  defaultLayoutIcons,
  DefaultVideoLayout,
} from "@vidstack/react/player/layouts/default";

import { DocumentItem } from "../../types/documents";
import StoryboardTimeSlider from "./components/storyboard-time-slider";
import { configureHlsProvider, videoSource } from "./lib/hls-provider";
import { useStoryboardThumbnails } from "./lib/use-storyboard-thumbnails";

export default function VideoPlayer({ document }: { document: DocumentItem }) {
  const thumbnails = useStoryboardThumbnails(document.meta.storyboard);

  return (
    <div className="flex min-h-0 grow">
      <MediaPlayer
        className="aspect-auto [&_video]:h-full"
        title={document.name}
        src={videoSource(document)}
        crossOrigin="use-credentials"
        onProviderChange={configureHlsProvider}
      >
        <MediaProvider />
        <DefaultVideoLayout
          thumbnails={thumbnails}
          icons={defaultLayoutIcons}
          slots={{ timeSlider: <StoryboardTimeSlider /> }}
        />
      </MediaPlayer>
    </div>
  );
}
