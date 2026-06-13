import UploadIcon from "@/components/icons/upload-icon";
import { Button } from "@/components/ui/button";
import { useFileStore } from "@/stores/use-file-store";

export default function UploadFilesButton() {
  const startUpload = useFileStore((s) => s.startUpload);

  return (
    <Button size="sm" variant="ghost" onClick={startUpload}>
      <UploadIcon />
      <span>Upload</span>
    </Button>
  );
}
