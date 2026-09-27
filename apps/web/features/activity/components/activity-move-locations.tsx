import type { PropsWithChildren } from "react";
import type { ActivityItem } from "../hooks/use-get-activity";
import { getPreviousLocation } from "../lib/activity";
import ActivityLocation from "./activity-location";

export default function ActivityMoveLocations({
  activity,
  children,
}: PropsWithChildren<{ activity: ActivityItem }>) {
  const previous = getPreviousLocation(activity);
  if (!previous) return children;

  return (
    <div className="flex flex-col gap-0.5">
      <ActivityLocation activity={activity} path={previous} label="From" />
      <ActivityLocation activity={activity} label="To" />
    </div>
  );
}
