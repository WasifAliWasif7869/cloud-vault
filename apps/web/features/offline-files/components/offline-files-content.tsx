import { useSortedOfflineFiles } from "../hooks/use-sorted-offline-files";
import OfflineFileRow from "./offline-file-row";
import OfflineFilesEmptyState from "./offline-files-empty-state";
import OpenOfflineFileButton from "./open-offline-file-button";
import RemoveOfflineFileButton from "./remove-offline-file-button";

export default function OfflineFilesContent() {
  const files = useSortedOfflineFiles();

  if (!files.length) return <OfflineFilesEmptyState />;

  return (
    <ul className="grow divide-y divide-border overflow-auto">
      {files.map((file) => (
        <OfflineFileRow key={file.document.documentId} file={file}>
          <OpenOfflineFileButton document={file.document} />
          <RemoveOfflineFileButton
            documentId={file.document.documentId}
            name={file.document.name}
          />
        </OfflineFileRow>
      ))}
    </ul>
  );
}
