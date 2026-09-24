import { createContext, useContext } from "react";

interface WindowsMethods {
  closeWindow: () => void;
  toggleMinimize: () => void;
  toggleMaximize: () => void;
  data: unknown;
  updateData: (data: unknown) => void;
}

export interface FloatingWindowsContextProps extends WindowsMethods {
  draggingRef: (node: HTMLElement | null) => void;
  windowRef: (node: HTMLElement | null) => void;
  focused: boolean;
}

export const FloatingWindowContext = createContext<FloatingWindowsContextProps>({
  draggingRef: () => {},
  windowRef: () => {},
  toggleMaximize: () => {},
  toggleMinimize: () => {},
  closeWindow: () => {},
  data: undefined,
  updateData: () => {},
  focused: false,
});

export const useFloatingWindowContext = () => useContext(FloatingWindowContext);
