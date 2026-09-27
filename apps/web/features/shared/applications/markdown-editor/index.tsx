import ViewerToolbar from "@/features/shared/common/documents/viewer-toolbar";
import { DocumentItem } from "../../types/documents";
import DownloadButton from "../image-viewer/components/download-button";
import ToolbarDivider from "../image-viewer/components/toolbar-divider";
import FormatButton from "./components/format-button";
import MarkdownDocument from "./components/markdown-document";
import MarkdownEditorProvider from "./components/markdown-editor-provider";
import SaveButton from "./components/save-button";
import {
  BLOCK_ACTIONS,
  HEADING_ACTIONS,
  HISTORY_ACTIONS,
  INLINE_ACTIONS,
} from "./lib/format-actions";

export default function MarkdownEditor({
  document,
}: {
  document: DocumentItem;
}) {
  return (
    <MarkdownEditorProvider document={document}>
      <MarkdownDocument>
        <ViewerToolbar label="Formatting">
          {HISTORY_ACTIONS.map((action) => (
            <FormatButton key={action.id} action={action} />
          ))}
          <ToolbarDivider />
          {HEADING_ACTIONS.map((action) => (
            <FormatButton key={action.id} action={action} />
          ))}
          <ToolbarDivider />
          {INLINE_ACTIONS.map((action) => (
            <FormatButton key={action.id} action={action} />
          ))}
          <ToolbarDivider />
          {BLOCK_ACTIONS.map((action) => (
            <FormatButton key={action.id} action={action} />
          ))}
          <span className="grow" />
          <SaveButton />
          <DownloadButton document={document} />
        </ViewerToolbar>
      </MarkdownDocument>
    </MarkdownEditorProvider>
  );
}
