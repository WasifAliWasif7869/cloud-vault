import { Button } from "@cloudvault/ui/components/button";
import Hint from "@/components/shared/hint";
import {
  isDownloadableFile,
  isZippable,
} from "@/features/shared/applications/download-manager/lib/download-format";
import {
  startDownloads,
  startZipDownload,
} from "@/features/shared/applications/download-manager/lib/download-manager";
import { pendingStatus } from "@/features/shared/common/documents/lib/document-status";
import type { DocumentItem } from "@/features/shared/types/documents";
import { formatBytes } from "@/lib/format";
import { DownloadIcon, FolderArchiveIcon } from "lucide-react";
import { useDocumentsSection } from "../hooks/use-documents-section";

export default function DownloadSelectionButtons({
  documents,
}: {
  documents: DocumentItem[];
}) {
  const { isTrashed } = useDocumentsSection();
  if (isTrashed) return null;

  const zippable = documents.filter(isZippable);
  const files = documents.filter(
    (document) => isDownloadableFile(document) && !pendingStatus(document),
  );
  const skippedFolders = documents.filter(
    (document) => document.type === "folder",
  ).length;
  const zipSize = zippable.reduce((sum, document) => sum + document.size, 0);
  const filesSize = files.reduce((sum, document) => sum + document.size, 0);

  return (
    <>
      <Hint
        label={`Download as ZIP · ${zippable.length} ${zippable.length === 1 ? "item" : "items"} · ${formatBytes(zipSize)} · includes folders`}
      >
        <span className="inline-flex">
          <Button
            size="sm"
            variant="ghost"
            disabled={!zippable.length}
            onClick={() =>
              startZipDownload({
                documentIds: zippable.map((document) => document.documentId),
                name: "CloudVault download.zip",
                size: zipSize,
              })
            }
          >
            <FolderArchiveIcon data-icon="inline-start" />
            <span>ZIP</span>
          </Button>
        </span>
      </Hint>
      <Hint
        label={`Download individually · ${files.length} ${files.length === 1 ? "file" : "files"} · ${formatBytes(filesSize)}${
          skippedFolders > 0
            ? ` · ${skippedFolders} ${skippedFolders === 1 ? "folder" : "folders"} skipped`
            : ""
        }`}
      >
        <span className="inline-flex">
          <Button
            size="sm"
            variant="ghost"
            disabled={!files.length}
            onClick={() => startDownloads(files)}
          >
            <DownloadIcon data-icon="inline-start" />
            <span>Files</span>
          </Button>
        </span>
      </Hint>
    </>
  );
}
