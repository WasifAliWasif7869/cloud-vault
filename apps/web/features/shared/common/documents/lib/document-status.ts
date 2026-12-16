import { badgeVariants } from "@cloudvault/ui/components/badge";
import type { VariantProps } from "class-variance-authority";
import { DocumentItem, DocumentStatus } from "../../../types/documents";

export const DOCUMENT_STATUS: Record<
  Exclude<DocumentStatus, "ready">,
  { label: string; badge: VariantProps<typeof badgeVariants>["variant"] }
> = {
  processing: { label: "Processing", badge: "info" },
  syncing: { label: "Syncing from Drive", badge: "info" },
  failed: { label: "Failed", badge: "destructive" },
  unsupported: { label: "Can't sync", badge: "warning" },
};

export const pendingStatus = (document: DocumentItem) =>
  document.status && document.status !== "ready" ? document.status : null;

export const statusLabel = (
  status: Exclude<DocumentStatus, "ready">,
  progress?: number,
) =>
  status === "processing" && progress !== undefined
    ? `${DOCUMENT_STATUS[status].label} ${progress}%`
    : DOCUMENT_STATUS[status].label;
