import type {
  DocumentItem,
  DocumentsListResponse,
} from "@/features/shared/types/documents";
import { get } from "@/lib/axios";
import { useQuery } from "@tanstack/react-query";

export const useMoveDestinationFolders = ({
  source,
  connectorId,
  parentId,
}: {
  source: DocumentItem["source"];
  connectorId: string | null;
  parentId: string | null;
}) => {
  const params = {
    source: source === "GoogleDrive" ? "drive" : "uploaded",
    parentId: parentId ?? undefined,
    connectorId: !parentId && connectorId ? connectorId : undefined,
  };

  return useQuery({
    queryKey: ["documents-list", "move-destination", params],
    queryFn: async () =>
      (await get<DocumentsListResponse>("/documents/list", { params })).data,
    select: (data) => ({
      folders: data.files.filter((file) => file.type === "folder"),
      rootParentId: parentId ? null : (data.files[0]?.parentId ?? null),
    }),
  });
};
