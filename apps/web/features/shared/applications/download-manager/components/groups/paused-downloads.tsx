import { UploadGroupHeader } from "@/features/shared/applications/upload-manager/components/common";
import { useDownloadStore } from "@/stores/use-download-store";
import CancelDownloadButton from "../cancel-download-button";
import DownloadFile from "../download-file";
import ResumeDownloadButton from "../resume-download-button";

export default function PausedDownloads() {
  const allItems = useDownloadStore((state) => state.items);
  const items = allItems.filter((item) => item.status === "paused");
  if (!items.length) return null;

  return (
    <section>
      <UploadGroupHeader>Paused ({items.length})</UploadGroupHeader>

      {items.map((item) => (
        <DownloadFile key={item.id} item={item}>
          <ResumeDownloadButton id={item.id} />
          <CancelDownloadButton id={item.id} />
        </DownloadFile>
      ))}
    </section>
  );
}
