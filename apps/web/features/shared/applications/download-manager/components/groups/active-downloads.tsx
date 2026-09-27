import { UploadGroupHeader } from "@/features/shared/applications/upload-manager/components/common";
import { useDownloadStore } from "@/stores/use-download-store";
import { isActiveDownload } from "../../lib/download-format";
import CancelDownloadButton from "../cancel-download-button";
import DownloadFile from "../download-file";
import PauseDownloadButton from "../pause-download-button";

export default function ActiveDownloads() {
  const allItems = useDownloadStore((state) => state.items);
  const items = allItems.filter(isActiveDownload);
  if (!items.length) return null;

  return (
    <section>
      <UploadGroupHeader>Downloading ({items.length})</UploadGroupHeader>

      {items.map((item) => (
        <DownloadFile key={item.id} item={item}>
          {item.kind === "file" &&
            (item.status === "downloading" || item.status === "queued") && (
              <PauseDownloadButton id={item.id} />
            )}
          <CancelDownloadButton id={item.id} />
        </DownloadFile>
      ))}
    </section>
  );
}
