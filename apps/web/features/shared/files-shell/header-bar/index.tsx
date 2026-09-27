import { Separator } from "@/components/ui/separator";
import CreateFolderButton from "./create-folder-button";
import NavigationButtons from "./navigation-buttons";
import PathBar from "./path-bar";
import SearchToggle from "./search-toggle";
import ShortcutsButton from "./shortcuts-button";
import SortMenu from "./sort-menu";
import UploadFilesButton from "./upload-files-button";
import ViewToggle from "./view-toggle";

export default function FilesHeaderBar() {
  return (
    <div className="headerbar h-12 p-2 flex gap-2 items-center border-b">
      <NavigationButtons />
      <PathBar />
      <SearchToggle />
      <Separator
        orientation="vertical"
        className="mx-1 h-4 bg-border data-vertical:w-px data-vertical:self-center"
      />
      <div className="-mx-1 flex shrink-0 items-center gap-1">
        <CreateFolderButton />
        <UploadFilesButton />
      </div>
      <Separator
        orientation="vertical"
        className="mx-1 h-4 bg-border data-vertical:w-px data-vertical:self-center"
      />
      <div className="flex shrink-0 items-center gap-1">
        <SortMenu />
        <ViewToggle />
        <ShortcutsButton />
      </div>
    </div>
  );
}
