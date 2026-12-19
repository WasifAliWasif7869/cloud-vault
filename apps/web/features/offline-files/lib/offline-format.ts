import type { OfflineSaveProgress } from "@/stores/use-offline-files";

export const savePercent = ({ received, total }: OfflineSaveProgress) =>
  total > 0 ? Math.min(99, Math.floor((received / total) * 100)) : 0;
