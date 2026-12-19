import { useOpenDocument } from "@/features/my-files/hooks/use-open-document";
import type { DocumentItem } from "@/features/shared/types/documents";
import { Button } from "@cloudvault/ui/components/button";

export default function OpenOfflineFileButton({
  document,
}: {
  document: DocumentItem;
}) {
  const openDocument = useOpenDocument();

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={() => openDocument(document)}
    >
      Open
    </Button>
  );
}
