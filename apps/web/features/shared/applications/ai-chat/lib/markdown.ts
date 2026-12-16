import { createCodePlugin } from "@streamdown/code";
import { harden } from "rehype-harden";
import {
  defaultRehypePlugins,
  type ControlsConfig,
  type StreamdownProps,
} from "streamdown";
import { BACKEND_URL } from "@/lib/constants";

export const COPIED_RESET_MS = 2000;

export const CHAT_MARKDOWN_PLUGINS: StreamdownProps["plugins"] = {
  code: createCodePlugin({ themes: ["github-dark", "github-dark"] }),
};

export const CHAT_MARKDOWN_SHIKI_THEME: StreamdownProps["shikiTheme"] = [
  "github-dark",
  "github-dark",
];

export const CHAT_MARKDOWN_CONTROLS: ControlsConfig = {
  code: { copy: true, download: true },
  table: true,
};

export const CHAT_MARKDOWN_REHYPE_PLUGINS: StreamdownProps["rehypePlugins"] = [
  defaultRehypePlugins.raw!,
  defaultRehypePlugins.sanitize!,
  defaultRehypePlugins.undoubleClobberPrefix!,
  [
    harden,
    {
      defaultOrigin: BACKEND_URL,
      allowedLinkPrefixes: ["*"],
      allowedProtocols: ["http", "https", "mailto"],
      allowedImagePrefixes: [],
      allowDataImages: false,
    },
  ],
];
