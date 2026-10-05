import { useGetConnectors } from "@/features/google-drive/hooks/use-get-connectors";
import { useDocumentFilters } from "@/features/my-files/hooks/use-documents-filters";
import { useDocumentsSection } from "@/features/my-files/hooks/use-documents-section";
import { useGetDocuments } from "@/features/my-files/hooks/use-get-documents";
import { useMoveDestinationFolders } from "@/features/shared/common/move-documents-modal/hooks/use-move-destination-folders";
import { useState } from "react";
import { useDocumentTarget } from "./use-document-target";

export type FolderTrail = { id: string; name: string }[];

export const useCurrentFolderTrail = (): FolderTrail => {
  const { isRecent, isTrashed } = useDocumentsSection();
  const { data } = useGetDocuments();
  return isRecent || isTrashed ? [] : (data?.data.breadcrumbs ?? []);
};

export const useFolderDestination = (initialTrail?: FolderTrail) => {
  const { source, connectorId } = useDocumentTarget();
  const { isRecent, isTrashed } = useDocumentsSection();
  const { filters } = useDocumentFilters();
  const { data: connectorsData } = useGetConnectors();
  const currentTrail = useCurrentFolderTrail();
  const [trail, setTrail] = useState<FolderTrail>(
    () => initialTrail ?? currentTrail,
  );

  const isDrive = source === "drive";
  const connector = connectorsData?.connectors.find(
    (item) => item.connectorId === connectorId,
  );
  const rootLabel = isDrive ? (connector?.name ?? "Google Drive") : "My Files";
  const currentId = trail.at(-1)?.id ?? null;
  const { data: destination, isPending } = useMoveDestinationFolders({
    source: isDrive ? "GoogleDrive" : "uploaded",
    connectorId,
    parentId: currentId,
  });

  const hasFolderNamed = (name: string) => {
    const needle = name.trim().toLowerCase();
    return !!destination?.folders.some(
      (folder) => folder.name.trim().toLowerCase() === needle,
    );
  };

  return {
    trail,
    setTrail,
    rootLabel,
    currentId,
    destinationName: trail.at(-1)?.name ?? rootLabel,
    folders: destination?.folders,
    isPending,
    isCurrentView:
      !isRecent && !isTrashed && currentId === (filters.parentId ?? null),
    hasFolderNamed,
  };
};

export type FolderDestination = ReturnType<typeof useFolderDestination>;
