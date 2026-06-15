import UploadManagerIcon from "@/components/icons/upload-manager-icon";
import { Button } from "@/components/ui/button";
import { useWindowsStore } from "@/stores/use-windows-store";
import dynamic from "next/dynamic";
const UploadManager = dynamic(() => import("../applications/upload-manager"), {
  ssr: false,
});

export default function UploadManagerTrigger() {
  const openWindow = useWindowsStore((state) => state.openWindow);
  return (
    <Button
      variant="ghost"
      className="p-0"
      onClick={() => {
        openWindow({
          id: "upload-manage",
          meta: {
            icon: <UploadManagerIcon className="size-7" />,
            title: "Upload Manager",
          },
          render: <UploadManager />,
        });
      }}
    >
      <UploadManagerIcon className="size-10" />
    </Button>
  );
}
