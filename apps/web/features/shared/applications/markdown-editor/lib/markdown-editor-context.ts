import { createContext, RefObject, useContext } from "react";
import { DocumentItem } from "../../../types/documents";

export interface MarkdownEditorContextValue {
  document: DocumentItem | null;
  editable: boolean;
  dirty: boolean;
  setDirty: (dirty: boolean) => void;
  surfaceRef: RefObject<HTMLDivElement | null>;
}

export const MarkdownEditorContext = createContext<MarkdownEditorContextValue>({
  document: null,
  editable: false,
  dirty: false,
  setDirty: () => {},
  surfaceRef: { current: null },
});

export const useMarkdownEditor = () => useContext(MarkdownEditorContext);
