import { useFloatingWindowContext } from "@/components/shared/floating-window";
import { useWindowsStore } from "@/stores/use-windows-store";
import { Upload } from "lucide-react";

export default function UploadManager() {
  const openWindow = useWindowsStore((state) => state.openWindow);
  return (
    <div>
      <button
        onClick={() => {
          openWindow({
            id: "upload-manage",
            meta: {
              icon: <Upload />,
              title: "Upload Manager",
            },
            data: { this: "That" },
            render: <DownloadManager />,
          });
        }}
      >
        UploadManager
      </button>
      <button
        onClick={() => {
          openWindow({
            id: "upload-manage-2",
            meta: {
              icon: <Upload />,
              title: "Upload Manager",
            },
            data: { this: "That 22" },
            render: <DownloadManager />,
          });
        }}
      >
        UploadManager
      </button>
    </div>
  );
}

const DownloadManager = () => {
  const { data } = useFloatingWindowContext();
  console.log(data);
  return <div>Download Manager</div>;
};
