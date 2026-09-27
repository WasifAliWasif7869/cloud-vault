"use client";

import EmptyState from "@/components/shared/empty-state";
import Loader from "@/components/shared/loader";
import { MAX_PREVIEW_BYTES } from "@/features/shared/common/documents/lib/document-kind";
import { formatBytes } from "@/lib/format";
import { FileSpreadsheetIcon } from "lucide-react";
import { DocumentItem } from "../../../types/documents";
import { useSpreadsheet } from "../hooks/use-spreadsheet";
import { useSpreadsheetView } from "../lib/spreadsheet-view-context";
import SheetTable from "./sheet-table";

export default function SheetBody({ document }: { document: DocumentItem }) {
  const { activeSheet } = useSpreadsheetView();
  const { data, isPending, isError } = useSpreadsheet(document);

  if (document.size > MAX_PREVIEW_BYTES) {
    return (
      <EmptyState
        className="grow p-8"
        icon={<FileSpreadsheetIcon />}
        title="Too large to preview"
        description={`Spreadsheets over ${formatBytes(MAX_PREVIEW_BYTES)} can't be opened here. Download it to view.`}
      />
    );
  }

  if (isPending) return <Loader size="lg" />;

  const sheet = data?.[activeSheet];
  if (isError || !sheet) {
    return (
      <EmptyState
        className="grow p-8"
        tone="destructive"
        icon={<FileSpreadsheetIcon />}
        title={`Couldn't open ${document.name}`}
        description="The file may be damaged or in an unsupported format."
      />
    );
  }

  return <SheetTable key={activeSheet} rows={sheet.rows} />;
}
