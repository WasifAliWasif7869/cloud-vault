import React from "react";
import ProfileWrapper from "./profile-wrapper";
import Toolbar from "./toolbar";

export default function MainFooter() {
  return (
    <div className="h-11 border-t-2 justify-between">
      <ProfileWrapper />
      <div>Active Tasks</div>
      <Toolbar />
    </div>
  );
}
