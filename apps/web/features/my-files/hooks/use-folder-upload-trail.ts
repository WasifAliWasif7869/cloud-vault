import {
  type FolderTrail,
  useCurrentFolderTrail,
} from "@/features/shared/hooks/use-folder-destination";
import type { DocumentItem } from "@/features/shared/types/documents";
import { useDocumentFilters } from "./use-documents-filters";
import { useDocumentsSection } from "./use-documents-section";

export const useFolderUploadTrail = (
  document: DocumentItem,
): FolderTrail | undefined => {
  const { isRecent, isTrashed } = useDocumentsSection();
  const { filters } = useDocumentFilters();
  const currentTrail = useCurrentFolderTrail();
  if (document.type !== "folder" || isRecent || isTrashed || filters.search) {
    return undefined;
  }
  return [...currentTrail, { id: document.documentId, name: document.name }];
};
