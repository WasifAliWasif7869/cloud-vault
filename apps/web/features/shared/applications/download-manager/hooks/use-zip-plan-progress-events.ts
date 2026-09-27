import { useSocketEvent } from "@/hooks/use-socket-event";
import { useDownloadStore } from "@/stores/use-download-store";
import type { ZipPreparation } from "../types";

export interface ZipPlanProgressPayload extends ZipPreparation {
  requestId: string;
}

export const useZipPlanProgressEvents = () => {
  useSocketEvent("zip-plan-progress", (event) => {
    const { requestId, ...preparation } = event as ZipPlanProgressPayload;
    const { items, updateItem } = useDownloadStore.getState();
    const item = items.find((entry) => entry.id === requestId);
    if (item?.status !== "preparing") return;
    updateItem({ id: requestId, preparation });
  });
};
