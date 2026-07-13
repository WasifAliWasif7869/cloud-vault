import UploadIcon from "@/components/icons/upload-icon";
import UploadManagerIcon from "@/components/icons/upload-manager-icon";
import { Button } from "@/components/ui/button";
import { useWindowsStore } from "@/stores/use-windows-store";
import dynamic from "next/dynamic";
import { initUpload } from "../applications/upload-manager/lib/upload-manager";
import { useParams, usePathname } from "next/navigation";
import { useEffect } from "react";
import { apiEvents } from "../applications/upload-manager/lib/apis";
import { useQueryClient } from "@tanstack/react-query";
import { ROUTES } from "@/lib/routes";
import { useDocumentFilters } from "@/features/my-files/hooks/use-documents-filters";
const UploadManager = dynamic(() => import("../applications/upload-manager"), {
  ssr: false,
});

export default function UploadFilesButton() {
  // const startUpload = useFileStore((s) => s.startUpload);
  const parentId = useParams().parentId as string;
  const pathname = usePathname();
  const { filters } = useDocumentFilters();
  const queryClient = useQueryClient();

  const source = pathname.startsWith(ROUTES.GOOGLE_DRIVE)
    ? "drive"
    : filters.source === "all"
      ? "uploaded"
      : filters.source;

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
      onClick={async () => {
        await initUpload(parentId, source);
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
