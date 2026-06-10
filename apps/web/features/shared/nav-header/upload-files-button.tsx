import UploadIcon from "@/components/icons/upload-icon";
import { Button } from "@/components/ui/button";

export default function UploadFilesButton() {
  const handleClick = async () => {
    try {
      const filesHandlers = await window.showOpenFilePicker({ multiple: true });
      console.log(filesHandlers);
    } catch {
      console.log(
        "User abort the request or did not provide the required permissions",
      );
    }
  };
  return (
    <Button size="sm" variant="ghost" onClick={handleClick}>
      <UploadIcon />
      <span>Upload</span>
    </Button>
  );
}
