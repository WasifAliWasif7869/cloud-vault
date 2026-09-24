import Empty from "@/components/icons/files-cons/empty";
import GenericAudio from "@/components/icons/files-cons/generic-audio";
import JPEG from "@/components/icons/files-cons/jpeg";
import JPG from "@/components/icons/files-cons/jpg";
import MKV from "@/components/icons/files-cons/mkv";
import MP3 from "@/components/icons/files-cons/mp3";
import PNG from "@/components/icons/files-cons/png";
import SVG from "@/components/icons/files-cons/svg";
import WAV from "@/components/icons/files-cons/wav";
import React from "react";

/**
 * Extension -> icon. Keys are whatever `mime.extension()` returns for the
 * document's mimeType, after `customExtensions` has had a chance to override.
 */
export const iconMap: Record<string, React.ElementType> = {
  png: PNG,
  jpg: JPG,
  jpeg: JPEG,
  svg: SVG,
  mp3: MP3,
  wav: WAV,
  weba: GenericAudio,
  oga: GenericAudio,
  ogg: GenericAudio,
  m4a: GenericAudio,
  flac: GenericAudio,
  aac: GenericAudio,
  mkv: MKV,
};

export const fallbackIcon = Empty;

/**
 * Extension -> colour token. The icon SVGs paint their body with
 * `currentColor`, so this is what tints them. Keeps the icons themselves dumb
 * and reusable, and finally puts the long-unused `--file-*` tokens to work.
 */
export const fileToneMap: Record<string, string> = {
  png: "text-file-image",
  jpg: "text-file-image",
  jpeg: "text-file-image",
  gif: "text-file-image",
  webp: "text-file-image",
  svg: "text-file-image",
  avif: "text-file-image",

  mkv: "text-file-video",
  mp4: "text-file-video",
  webm: "text-file-video",
  mov: "text-file-video",
  avi: "text-file-video",

  mp3: "text-file-audio",
  wav: "text-file-audio",
  weba: "text-file-audio",
  oga: "text-file-audio",
  ogg: "text-file-audio",
  m4a: "text-file-audio",
  flac: "text-file-audio",
  aac: "text-file-audio",

  pdf: "text-file-pdf",

  doc: "text-file-doc",
  docx: "text-file-doc",
  odt: "text-file-doc",
  rtf: "text-file-doc",
  txt: "text-file-doc",
  md: "text-file-doc",

  xls: "text-file-sheet",
  xlsx: "text-file-sheet",
  ods: "text-file-sheet",
  csv: "text-file-sheet",

  zip: "text-file-archive",
  rar: "text-file-archive",
  "7z": "text-file-archive",
  tar: "text-file-archive",
  gz: "text-file-archive",
  bz2: "text-file-archive",
};

export const fallbackTone = "text-file-default";
