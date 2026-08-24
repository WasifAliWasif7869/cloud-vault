import UploadIcon from "@/components/icons/upload-icon";
import UploadManagerIcon from "@/components/icons/upload-manager-icon";
import { Button } from "@/components/ui/button";
import { useGetStorageUsage } from "@/hooks/use-get-storage-usage";
import { useWindowsStore } from "@/stores/use-windows-store";
import dynamic from "next/dynamic";
import { initUpload } from "../applications/upload-manager/lib/upload-manager";
import { useParams } from "next/navigation";
import { useEffect } from "react";
import { apiEvents } from "../applications/upload-manager/lib/apis";
import { useQueryClient } from "@tanstack/react-query";
import { useDocumentTarget } from "../hooks/use-document-target";
const UploadManager = dynamic(() => import("../applications/upload-manager"), {
  ssr: false,
});

export default function UploadFilesButton() {
  // const startUpload = useFileStore((s) => s.startUpload);
  const parentId = useParams().parentId as string;
  const queryClient = useQueryClient();
  const { source, connectorId, isReady } = useDocumentTarget();
  const { data: storage } = useGetStorageUsage();

  const openWindow = useWindowsStore((state) => state.openWindow);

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
  });

  return (
    <Button
      size="sm"
      variant="ghost"
      disabled={!isReady}
      title={isReady ? undefined : "Pick a Drive account first"}
      onClick={async () => {
        await initUpload(
          parentId,
          source,
          connectorId ?? undefined,
          source === "drive" ? undefined : storage?.storage.available,
        );
        openWindow({
          id: "upload-manager",
          meta: {
            icon: <UploadManagerIcon className="size-7" />,
            title: "Upload Manager",
            color: "slate",
          },
          render: <UploadManager />,
        });
      }}
    >
      <UploadIcon />
      <span>Upload</span>
    </Button>
  );
}
