"use client";
import "@vidstack/react/player/styles/default/theme.css";
import "@vidstack/react/player/styles/default/layouts/video.css";
import { MediaPlayer, MediaProvider } from "@vidstack/react";
import {
  defaultLayoutIcons,
  DefaultVideoLayout,
} from "@vidstack/react/player/layouts/default";

import { DocumentItem } from "../../types/documents";

export default function VideoPlayer({ document }: { document: DocumentItem }) {
  return (
    <div className="flex grow items-center justify-center">
      <MediaPlayer
        title="Sprite Fight"
        src={document.fileUri!}
        crossOrigin="use-credentials"
      >
        <MediaProvider />
        <DefaultVideoLayout
          thumbnails={document.meta.storyboard}
          icons={defaultLayoutIcons}
        />
      </MediaPlayer>
    </div>
  );
}
