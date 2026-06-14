import React from "react";
import ProfileWrapper from "./profile-wrapper";
import Taskbar from "./taskbar";
import Toolbar from "./toolbar";
import UploadManager from "./upload-manager";

export default function MainFooter() {
  return (
    <div className="h-11 border-t-2 justify-between items-center flex p-2">
      <div className="flex gap-2">
        <ProfileWrapper />
        <UploadManager />
      </div>
      <Taskbar />
      <Toolbar />
    </div>
  );
}
