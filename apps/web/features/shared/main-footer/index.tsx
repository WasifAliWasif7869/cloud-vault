import React from "react";
import ProfileWrapper from "./profile-wrapper";
import Toolbar from "./toolbar";

export default function MainFooter() {
  return (
    <div className="h-11 border-t-2 justify-between items-center flex p-2">
      <ProfileWrapper />
      <div>Active Tasks</div>
      <Toolbar />
    </div>
  );
}
