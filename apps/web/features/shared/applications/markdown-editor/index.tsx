import ViewerToolbar from "@/features/shared/common/documents/viewer-toolbar";
import { DocumentItem } from "../../types/documents";
import DownloadButton from "../image-viewer/components/download-button";
import MarkdownDocument from "./components/markdown-document";
import MarkdownEditorProvider from "./components/markdown-editor-provider";

export default function MarkdownEditor({
  document,
}: {
  document: DocumentItem;
}) {
  return (
    <MarkdownEditorProvider document={document}>
      <MarkdownDocument>
        <ViewerToolbar label="Markdown actions">
          <span className="grow" />
          <DownloadButton document={document} />
        </ViewerToolbar>
      </MarkdownDocument>
    </MarkdownEditorProvider>
  );
}
