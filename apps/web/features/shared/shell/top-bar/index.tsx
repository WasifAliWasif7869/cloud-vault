import ActivitiesButton from "./activities-button";
import Clock from "./clock";
import StatusArea from "./status-area";

export default function TopBar() {
  return (
    <div className="shell-blur relative z-30 flex h-7 shrink-0 items-center justify-between border-b text-topbar-foreground">
      <ActivitiesButton />
      <div className="absolute left-1/2 -translate-x-1/2">
        <Clock />
      </div>
      <StatusArea />
    </div>
  );
}
