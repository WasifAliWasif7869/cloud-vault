import type { BrowserTransfer } from "@/features/shared/applications/browser/lib/apis";
import { showTransferToast } from "@/features/shared/applications/browser/lib/transfers";
import { useSocketEvent } from "@/hooks/use-socket-event";

export const useBrowserTransferEvents = () => {
  useSocketEvent("browser-transfer", (data) => {
    showTransferToast(data as BrowserTransfer);
  });
};
