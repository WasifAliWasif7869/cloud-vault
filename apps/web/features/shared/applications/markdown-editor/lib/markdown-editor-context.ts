import { createContext, useContext } from "react";
import { DocumentItem } from "../../../types/documents";

export interface MarkdownEditorContextValue {
  document: DocumentItem | null;
}

export const MarkdownEditorContext = createContext<MarkdownEditorContextValue>({
  document: null,
});

export const useMarkdownEditor = () => useContext(MarkdownEditorContext);
