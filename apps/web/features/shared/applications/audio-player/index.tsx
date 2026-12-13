"use client";
import "@vidstack/react/player/styles/default/theme.css";
import "@vidstack/react/player/styles/default/layouts/audio.css";
import { MediaPlayer, MediaProvider } from "@vidstack/react";
import {
  DefaultAudioLayout,
  defaultLayoutIcons,
} from "@vidstack/react/player/layouts/default";
import { PlayableDocument } from "../../types/documents";
import AudioArtwork from "./components/audio-artwork";
import TrackInfo from "./components/track-info";
import { AUDIO_PLAYER_THEME, audioSource } from "./lib/audio-player";

export default function AudioPlayer({
  document,
}: {
  document: PlayableDocument;
}) {
  return (
    <div className="flex min-h-0 grow items-center justify-center overflow-y-auto bg-linear-to-b from-surface-2 to-surface-0 p-6">
      <MediaPlayer
        className="max-w-md"
        title={document.name}
        src={audioSource(document)}
        viewType="audio"
        crossOrigin="use-credentials"
        currentTime={document.startTime}
        autoPlay
        style={AUDIO_PLAYER_THEME}
      >
        <MediaProvider />
        <div className="flex w-full flex-col items-center gap-6">
          <AudioArtwork />
          <TrackInfo document={document} />
          <DefaultAudioLayout icons={defaultLayoutIcons} colorScheme="dark" />
        </div>
      </MediaPlayer>
    </div>
  );
}
