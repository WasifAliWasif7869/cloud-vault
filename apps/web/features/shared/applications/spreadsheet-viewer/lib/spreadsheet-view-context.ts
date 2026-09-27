import { createContext, useContext } from "react";

export interface SpreadsheetViewContextValue {
  activeSheet: number;
  search: string;
  setActiveSheet: (index: number) => void;
  setSearch: (query: string) => void;
}

export const SpreadsheetViewContext =
  createContext<SpreadsheetViewContextValue>({
    activeSheet: 0,
    search: "",
    setActiveSheet: () => {},
    setSearch: () => {},
  });

export const useSpreadsheetView = () => useContext(SpreadsheetViewContext);
