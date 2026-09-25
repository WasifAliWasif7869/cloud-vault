import { createContext, useContext } from "react";
import type { PickedFile } from "../../lib/files";

export interface FilePickerContextValue {
  choosing: boolean;
  accept: string;
  multiple: boolean;
  selected: Map<string, PickedFile>;
  toggle: (file: PickedFile) => void;
}

export const FilePickerContext = createContext<FilePickerContextValue>({
  choosing: false,
  accept: "",
  multiple: false,
  selected: new Map(),
  toggle: () => {},
});

export const useFilePicker = () => useContext(FilePickerContext);
