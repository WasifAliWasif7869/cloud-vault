"use client";

import { useAiChatStore } from "@/stores/use-ai-chat-store";
import type { KeyboardEvent } from "react";
import { useRenameChat } from "../../hooks/use-rename-chat";

const MAX_TITLE_LENGTH = 80;

export default function ChatTitle({
  chatId,
  title,
}: {
  chatId: string;
  title: string;
}) {
  const isEditing = useAiChatStore((state) => state.renamingChatId === chatId);
  const setRenamingChatId = useAiChatStore((state) => state.setRenamingChatId);
  const { mutate: rename } = useRenameChat();

  const focusOnEdit = (node: HTMLSpanElement | null) => {
    if (!node || !isEditing || document.activeElement === node) return;
    node.focus();
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(node);
    selection?.removeAllRanges();
    selection?.addRange(range);
  };

  const commit = (node: HTMLSpanElement) => {
    const next = (node.textContent ?? "").trim().slice(0, MAX_TITLE_LENGTH);
    if (!next || next === title) node.textContent = title;
    else rename({ chatId, title: next });
    setRenamingChatId(null);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLSpanElement>) => {
    if (!isEditing) return;
    event.stopPropagation();
    if (event.key === "Enter") {
      event.preventDefault();
      event.currentTarget.blur();
    } else if (event.key === "Escape") {
      event.preventDefault();
      event.currentTarget.textContent = title;
      event.currentTarget.blur();
    }
  };

  return (
    <span
      ref={focusOnEdit}
      data-editing={isEditing || undefined}
      contentEditable={isEditing}
      suppressContentEditableWarning
      title={title}
      className="min-w-0 flex-1 truncate data-editing:cursor-text data-editing:overflow-visible data-editing:rounded-sm data-editing:bg-surface-1 data-editing:px-1 data-editing:text-foreground-strong data-editing:ring-2 data-editing:ring-ring data-editing:outline-none"
      onKeyDown={handleKeyDown}
      onBlur={(event) => {
        if (isEditing) commit(event.currentTarget);
      }}
    >
      {title}
    </span>
  );
}
