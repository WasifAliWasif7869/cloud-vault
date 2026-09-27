"use client";

import UploadIcon from "@/components/icons/upload-icon";
import { Button } from "@/components/ui/button";
import { useGetStorageUsage } from "@/hooks/use-get-storage-usage";
import { initUpload } from "@/features/shared/applications/upload-manager/lib/upload-manager";
import { useParams } from "next/navigation";
import { useEffect } from "react";
import { apiEvents } from "@/features/shared/applications/upload-manager/lib/apis";
import { useQueryClient } from "@tanstack/react-query";
import { useDocumentTarget } from "@/features/shared/hooks/use-document-target";

export default function UploadFilesButton() {
  const parentId = useParams().parentId as string;
  const queryClient = useQueryClient();
  const { source, connectorId, isReady } = useDocumentTarget();
  const { data: storage } = useGetStorageUsage();

  useEffect(() => {
    const invalidateDocumentsList = () => {
      queryClient.invalidateQueries({ queryKey: ["documents-list"] });
    };
    apiEvents.addEventListener("document-uploaded", invalidateDocumentsList);
    return () => {
      apiEvents.removeEventListener(
        "document-uploaded",
        invalidateDocumentsList,
      );
    };
  }, [queryClient]);

  return (
    <Button
      size="sm"
      variant="ghost"
      disabled={!isReady}
      title={isReady ? undefined : "Pick a Drive account first"}
      onClick={() =>
        initUpload(
          parentId,
          source,
          connectorId ?? undefined,
          source === "drive" ? undefined : storage?.storage.available,
        )
      }
    >
      <UploadIcon data-icon="inline-start" />
      <span>Upload</span>
    </Button>
  );
}
