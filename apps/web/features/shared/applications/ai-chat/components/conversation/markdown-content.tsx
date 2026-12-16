"use client";

import { Streamdown } from "streamdown";
import {
  CHAT_MARKDOWN_CONTROLS,
  CHAT_MARKDOWN_PLUGINS,
  CHAT_MARKDOWN_REHYPE_PLUGINS,
  CHAT_MARKDOWN_SHIKI_THEME,
} from "../../lib/markdown";

export default function MarkdownContent({
  markdown,
  isStreaming = false,
}: {
  markdown: string;
  isStreaming?: boolean;
}) {
  return (
    <Streamdown
      className="min-w-0 text-sm text-foreground wrap-anywhere"
      plugins={CHAT_MARKDOWN_PLUGINS}
      shikiTheme={CHAT_MARKDOWN_SHIKI_THEME}
      controls={CHAT_MARKDOWN_CONTROLS}
      rehypePlugins={CHAT_MARKDOWN_REHYPE_PLUGINS}
      isAnimating={isStreaming}
      caret={isStreaming ? "block" : undefined}
    >
      {markdown}
    </Streamdown>
  );
}
