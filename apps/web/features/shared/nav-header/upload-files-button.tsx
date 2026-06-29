import UploadIcon from "@/components/icons/upload-icon";
import UploadManagerIcon from "@/components/icons/upload-manager-icon";
import { Button } from "@/components/ui/button";
import { useWindowsStore } from "@/stores/use-windows-store";
import dynamic from "next/dynamic";
import { initUpload } from "../applications/upload-manager/lib/upload-manager";
const UploadManager = dynamic(() => import("../applications/upload-manager"), {
  ssr: false,
});

export default function UploadFilesButton() {
  // const startUpload = useFileStore((s) => s.startUpload);

  const openWindow = useWindowsStore((state) => state.openWindow);

  return (
    <Button
      size="sm"
      variant="ghost"
      onClick={async () => {
        await initUpload();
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
