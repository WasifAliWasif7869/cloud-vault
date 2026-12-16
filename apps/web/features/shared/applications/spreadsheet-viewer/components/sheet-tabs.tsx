"use client";

import { Button } from "@cloudvault/ui/components/button";
import { DocumentItem } from "../../../types/documents";
import { useSpreadsheet } from "../hooks/use-spreadsheet";
import { useSpreadsheetView } from "../lib/spreadsheet-view-context";

export default function SheetTabs({ document }: { document: DocumentItem }) {
  const { activeSheet, setActiveSheet } = useSpreadsheetView();
  const { data } = useSpreadsheet(document);
  const sheet = data?.[activeSheet];
  if (!data || !sheet) return null;

  return (
    <div className="flex h-9 shrink-0 items-center gap-2 border-t border-border bg-surface-3 px-2">
      <div
        role="tablist"
        aria-label="Sheets"
        className="flex min-w-0 grow items-center gap-0.5 overflow-x-auto"
      >
        {data.map((item, index) => (
          <Button
            key={item.name}
            role="tab"
            size="xs"
            variant="ghost"
            aria-selected={index === activeSheet}
            data-active={index === activeSheet || undefined}
            className="shrink-0 data-active:bg-accent data-active:text-foreground-strong"
            onClick={() => setActiveSheet(index)}
          >
            {item.name}
          </Button>
        ))}
      </div>
      <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
        {sheet.rows.length.toLocaleString()} rows
      </span>
    </div>
  );
}
