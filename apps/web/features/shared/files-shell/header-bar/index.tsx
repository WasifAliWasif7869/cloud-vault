import { Separator } from "@/components/ui/separator";
import CreateFolderButton from "./create-folder-button";
import NavigationButtons from "./navigation-buttons";
import PathBar from "./path-bar";
import SearchToggle from "./search-toggle";
import SortMenu from "./sort-menu";
import UploadFilesButton from "./upload-files-button";
import ViewToggle from "./view-toggle";

export default function FilesHeaderBar() {
  return (
    <div className="headerbar h-12 p-2 flex gap-2 items-center border-b">
      <NavigationButtons />
      <PathBar />
      <SearchToggle />
      <Separator orientation="vertical" className="h-5" />
      <CreateFolderButton />
      <UploadFilesButton />
      <Separator orientation="vertical" className="h-5" />
      <SortMenu />
      <ViewToggle />
    </div>
  );
}
