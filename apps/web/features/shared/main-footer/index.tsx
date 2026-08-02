import AccountSettingsTrigger from "./account-settings-trigger";
import Profile from "./profile";
import Taskbar from "./taskbar";
import Toolbar from "./toolbar";
import UploadManagerTrigger from "./upload-manager";

export default function MainFooter() {
  return (
    <div className="glass h-11 border-t-2 justify-between items-center flex p-2">
      <div className="flex gap-2 items-center">
        <Profile />
        <UploadManagerTrigger />
        <AccountSettingsTrigger />
      </div>
      <Taskbar />
      <Toolbar />
    </div>
  );
}
