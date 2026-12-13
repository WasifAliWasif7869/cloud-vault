import FolderIcon from "@/components/icons/folder-icon";
import HomeFileIcon from "@/features/shared/applications/browser/components/files/home-file-icon";
import WindowFileTile from "./window-file-tile";

export default function WindowFileGrid() {
  return (
    <div className="grid min-h-0 grow grid-cols-4 content-start gap-1 p-2 sm:grid-cols-6">
      <WindowFileTile name="Design" meta="12 items">
        <FolderIcon className="size-9" />
      </WindowFileTile>
      <WindowFileTile name="Trip 2024" meta="58 items">
        <FolderIcon className="size-9" />
      </WindowFileTile>
      <WindowFileTile name="cover.png" meta="2.4 MB" selected>
        <span className="size-9 [&>svg]:size-full">
          <HomeFileIcon name="cover.png" />
        </span>
      </WindowFileTile>
      <WindowFileTile name="teaser.mkv" meta="418 MB">
        <span className="size-9 [&>svg]:size-full">
          <HomeFileIcon name="teaser.mkv" />
        </span>
      </WindowFileTile>
      <WindowFileTile name="notes.jpg" meta="880 KB">
        <span className="size-9 [&>svg]:size-full">
          <HomeFileIcon name="notes.jpg" />
        </span>
      </WindowFileTile>
      <WindowFileTile name="demo.mp3" meta="6.1 MB">
        <span className="size-9 [&>svg]:size-full">
          <HomeFileIcon name="demo.mp3" />
        </span>
      </WindowFileTile>
    </div>
  );
}
