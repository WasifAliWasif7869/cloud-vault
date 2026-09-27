import ViewerToolbar from "@/features/shared/common/documents/viewer-toolbar";
import { DocumentItem } from "../../types/documents";
import DownloadButton from "../image-viewer/components/download-button";
import WordPage from "./components/word-page";

export default function WordViewer({ document }: { document: DocumentItem }) {
  return (
    <div className="flex min-h-0 grow flex-col">
      <ViewerToolbar label="Document actions">
        <span className="grow" />
        <DownloadButton document={document} />
      </ViewerToolbar>
      <WordPage document={document} />
    </div>
  );
}
