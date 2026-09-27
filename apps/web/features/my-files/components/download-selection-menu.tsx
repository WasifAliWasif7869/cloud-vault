import { Button } from "@/components/ui/button";
import Hint from "@/components/shared/hint";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { DownloadIcon, FileArchiveIcon, FilesIcon } from "lucide-react";
import { useDocumentsSection } from "../hooks/use-documents-section";

const ITEM_CLASS =
  "gap-2.5 px-2 py-1.5 [&>svg]:text-muted-foreground items-start";

export default function DownloadSelectionMenu({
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
    <DropdownMenu>
      <Hint label="Download selected">
        <DropdownMenuTrigger
          render={
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label="Download selected"
              className="data-popup-open:bg-secondary"
            />
          }
        >
          <DownloadIcon />
        </DropdownMenuTrigger>
      </Hint>
      <DropdownMenuContent side="top" align="center" className="w-64 p-1.5">
        <DropdownMenuItem
          className={ITEM_CLASS}
          disabled={!zippable.length}
          onClick={() =>
            startZipDownload({
              documentIds: zippable.map((document) => document.documentId),
              name: "CloudVault download.zip",
              size: zipSize,
            })
          }
        >
          <FileArchiveIcon className="mt-0.5" />
          <span className="flex flex-col">
            <span>Download as ZIP</span>
            <span className="text-xs text-muted-foreground">
              {zippable.length} {zippable.length === 1 ? "item" : "items"} ·{" "}
              {formatBytes(zipSize)} · includes folders
            </span>
          </span>
        </DropdownMenuItem>
        <DropdownMenuItem
          className={ITEM_CLASS}
          disabled={!files.length}
          onClick={() => startDownloads(files)}
        >
          <FilesIcon className="mt-0.5" />
          <span className="flex flex-col">
            <span>Download individually</span>
            <span className="text-xs text-muted-foreground">
              {files.length} {files.length === 1 ? "file" : "files"} ·{" "}
              {formatBytes(filesSize)} · choose a folder
              {skippedFolders > 0
                ? ` · ${skippedFolders} ${skippedFolders === 1 ? "folder" : "folders"} skipped`
                : ""}
            </span>
          </span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
