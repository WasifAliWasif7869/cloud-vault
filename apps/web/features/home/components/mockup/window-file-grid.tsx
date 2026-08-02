import FolderIcon from "@/components/icons/folder-icon";
import JPG from "@/components/icons/files-cons/jpg";
import MKV from "@/components/icons/files-cons/mkv";
import MP3 from "@/components/icons/files-cons/mp3";
import PNG from "@/components/icons/files-cons/png";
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
        <PNG className="size-9" />
      </WindowFileTile>
      <WindowFileTile name="teaser.mkv" meta="418 MB">
        <MKV className="size-9" />
      </WindowFileTile>
      <WindowFileTile name="notes.jpg" meta="880 KB">
        <JPG className="size-9" />
      </WindowFileTile>
      <WindowFileTile name="demo.mp3" meta="6.1 MB">
        <MP3 className="size-9" />
      </WindowFileTile>
    </div>
  );
}
