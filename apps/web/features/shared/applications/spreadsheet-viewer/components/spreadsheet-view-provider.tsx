"use client";

import { PropsWithChildren, useState } from "react";
import { SpreadsheetViewContext } from "../lib/spreadsheet-view-context";

export default function SpreadsheetViewProvider({
  children,
}: PropsWithChildren) {
  const [activeSheet, setActiveSheet] = useState(0);
  const [search, setSearch] = useState("");

  return (
    <SpreadsheetViewContext.Provider
      value={{ activeSheet, search, setActiveSheet, setSearch }}
    >
      {children}
    </SpreadsheetViewContext.Provider>
  );
}
