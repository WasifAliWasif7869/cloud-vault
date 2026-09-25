import type { BrowserTransfer } from "@/features/shared/applications/browser/lib/apis";
import { showTransferToast } from "@/features/shared/applications/browser/lib/transfers";
import { STORAGE_USAGE_QUERY_KEY } from "@/hooks/use-get-storage-usage";
import { useSocketEvent } from "@/hooks/use-socket-event";
import { useQueryClient } from "@tanstack/react-query";

export const useBrowserTransferEvents = () => {
  const queryClient = useQueryClient();

  useSocketEvent("browser-transfer", async (data) => {
    const transfer = data as BrowserTransfer;
    showTransferToast(transfer);
    if (transfer.status !== "saved") return;
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["documents-list"] }),
      queryClient.invalidateQueries({ queryKey: STORAGE_USAGE_QUERY_KEY }),
    ]);
  });
};
