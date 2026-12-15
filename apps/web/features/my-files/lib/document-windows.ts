import {
  isCsvDocument,
  isMarkdownDocument,
  isWordDocument,
  isWorkbookDocument,
} from "@/features/shared/common/documents/lib/document-kind";
import type { DocumentItem } from "@/features/shared/types/documents";
import type { WindowColor } from "@/lib/floating-window-constants";

interface DocumentApp {
  appId: string;
  color: WindowColor;
  playable?: boolean;
}

export const documentAppOf = (document: DocumentItem): DocumentApp | null => {
  if (document.type === "folder") return null;
  const { mimeType } = document;
  if (mimeType.startsWith("image/"))
    return { appId: "image-viewer", color: "indigo" };
  if (mimeType.startsWith("video/"))
    return { appId: "video-player", color: "violet", playable: true };
  if (mimeType === "application/pdf")
    return { appId: "pdf-viewer", color: "rose" };
  if (isCsvDocument(document) || isWorkbookDocument(document))
    return { appId: "spreadsheet-viewer", color: "emerald" };
  if (isWordDocument(document)) return { appId: "word-viewer", color: "blue" };
  if (isMarkdownDocument(document))
    return { appId: "markdown-editor", color: "slate" };
  if (mimeType.startsWith("audio/"))
    return { appId: "audio-player", color: "teal", playable: true };
  if (mimeType.startsWith("text/"))
    return { appId: "text-viewer", color: "slate" };
  return null;
};

export const documentWindowId = (appId: string, documentId: string) =>
  `${appId}:${documentId}`;
