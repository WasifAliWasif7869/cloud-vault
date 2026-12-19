import { Button } from "@cloudvault/ui/components/button";
import { useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { removeOfflineFile } from "../lib/offline-files";

export default function RemoveOfflineFileButton({
  documentId,
  name,
}: {
  documentId: string;
  name: string;
}) {
  const queryClient = useQueryClient();

  async function handleRemove() {
    await removeOfflineFile(documentId);
    await queryClient.invalidateQueries({
      queryKey: ["offline-files", "storage-estimate"],
    });
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label={`Remove offline copy of ${name}`}
      title="Remove offline copy"
      onClick={handleRemove}
    >
      <Trash2 />
    </Button>
  );
}
