"use client";

import { Separator } from "@cloudvault/ui/components/separator";
import { ROUTES } from "@/lib/routes";
import { usePathname } from "next/navigation";
import ActivityPathBar from "./activity-path-bar";
import CreateFolderButton from "./create-folder-button";
import NavigationButtons from "./navigation-buttons";
import OfflinePathBar from "./offline-path-bar";
import PathBar from "./path-bar";
import RefreshButton from "./refresh-button";
import SearchToggle from "./search-toggle";
import ShortcutsButton from "./shortcuts-button";
import SortMenu from "./sort-menu";
import UploadFilesButton from "./upload-files-button";
import ViewToggle from "./view-toggle";

export default function FilesHeaderBar() {
  const pathname = usePathname();

  if (pathname === ROUTES.OFFLINE) {
    return (
      <div
        data-tour="files-headerbar"
        className="headerbar h-12 p-2 flex gap-2 items-center border-b"
      >
        <NavigationButtons />
        <OfflinePathBar />
        <ShortcutsButton />
      </div>
    );
  }

  if (pathname === ROUTES.ACTIVITY) {
    return (
      <div
        data-tour="files-headerbar"
        className="headerbar h-12 p-2 flex gap-2 items-center border-b"
      >
        <NavigationButtons />
        <ActivityPathBar />
        <SearchToggle />
        <Separator
          orientation="vertical"
          className="mx-1 h-4 bg-border data-vertical:w-px data-vertical:self-center"
        />
        <ShortcutsButton />
      </div>
    );
  }

  return (
    <div
      data-tour="files-headerbar"
      className="headerbar h-12 p-2 flex gap-2 items-center border-b"
    >
      <NavigationButtons />
      <RefreshButton />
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
