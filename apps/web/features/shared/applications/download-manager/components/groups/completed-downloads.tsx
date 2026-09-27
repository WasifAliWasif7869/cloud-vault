import { UploadGroupHeader } from "@/features/shared/applications/upload-manager/components/common";
import { useDownloadStore } from "@/stores/use-download-store";
import DownloadFile from "../download-file";
import RemoveDownloadButton from "../remove-download-button";

export default function CompletedDownloads() {
  const allItems = useDownloadStore((state) => state.items);
  const items = allItems.filter((item) => item.status === "completed");
  if (!items.length) return null;

  return (
    <section>
      <UploadGroupHeader>Completed ({items.length})</UploadGroupHeader>

      {items.map((item) => (
        <DownloadFile key={item.id} item={item}>
          <RemoveDownloadButton id={item.id} />
        </DownloadFile>
      ))}
    </section>
  );
}
