import UploadManagerIcon from "@/components/icons/upload-manager-icon";
import { Button } from "@/components/ui/button";
import { useWindowsStore } from "@/stores/use-windows-store";
import dynamic from "next/dynamic";
const UploadManager = dynamic(() => import("../applications/upload-manager"), {
  ssr: false,
});

export default function UploadManagerTrigger() {
  const openWindow = useWindowsStore((state) => state.openWindow);
  const windows = useWindowsStore((state) => state.windows);
  const isAlreadyOpen = windows.some((w) => w.id === "upload-manager");
  return (
    <Button
      variant="ghost"
      className="p-0"
      onClick={() => {
        if (isAlreadyOpen) return;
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
      <UploadManagerIcon className="size-10" />
    </Button>
  );
}
