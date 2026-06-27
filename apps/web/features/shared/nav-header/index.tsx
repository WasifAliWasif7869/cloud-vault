import { Separator } from "@/components/ui/separator";
import CreateFolderButton from "./create-folder-button";
import UploadFilesButton from "./upload-files-button";
import GoogleDriveBadge from "./google-drive-badge";

export default function NavHeader() {
  return (
    <div className="glass h-9 p-1 border-b-2 flex gap-1 items-center">
      <CreateFolderButton />
      <UploadFilesButton />
      <Separator orientation="vertical" />
      <GoogleDriveBadge />
    </div>
  );
}
