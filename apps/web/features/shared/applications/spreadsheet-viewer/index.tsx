import ViewerToolbar from "@/features/shared/common/documents/viewer-toolbar";
import { DocumentItem } from "../../types/documents";
import DownloadButton from "../image-viewer/components/download-button";
import SheetBody from "./components/sheet-body";
import SheetSearchInput from "./components/sheet-search-input";
import SheetTabs from "./components/sheet-tabs";
import SpreadsheetViewProvider from "./components/spreadsheet-view-provider";

export default function SpreadsheetViewer({
  document,
}: {
  document: DocumentItem;
}) {
  return (
    <SpreadsheetViewProvider>
      <div className="flex min-h-0 grow flex-col">
        <ViewerToolbar label="Spreadsheet actions">
          <SheetSearchInput />
          <span className="grow" />
          <DownloadButton document={document} />
        </ViewerToolbar>
        <SheetBody document={document} />
        <SheetTabs document={document} />
      </div>
    </SpreadsheetViewProvider>
  );
}
