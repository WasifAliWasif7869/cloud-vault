import { ContextMenuItem } from "@cloudvault/ui/components/context-menu";
import { useRetryProcessing } from "@/features/shared/hooks/use-retry-processing";
import { DocumentItem } from "@/features/shared/types/documents";

export default function RetryProcessingItem({
  document,
}: {
  document: DocumentItem;
}) {
  const { mutate, isPending } = useRetryProcessing();

  if (document.status !== "failed") return null;

  return (
    <ContextMenuItem
      disabled={isPending}
      onClick={() => mutate(document.documentId)}
    >
      Retry processing
    </ContextMenuItem>
  );
}
