import ErrorFallback from "@/components/shared/error-fallback";
import { useActivityAddedEvents } from "../hooks/use-activity-added-events";
import { useGetActivity } from "../hooks/use-get-activity";
import { groupActivitiesByDay } from "../lib/activity";
import ActivityContext from "./activity-context";
import ActivityEmptyState from "./activity-empty-state";
import ActivityLeadingIcon from "./activity-leading-icon";
import ActivityLocation from "./activity-location";
import ActivityMoveLocations from "./activity-move-locations";
import ActivityRow from "./activity-row";
import ActivitySkeleton from "./activity-skeleton";
import ActivitySummary from "./activity-summary";
import ActivitySyncSummary from "./activity-sync-summary";
import ActivityGroupHeader from "./groups/activity-group-header";
import ActivityGroupList from "./groups/activity-group-list";

export default function ActivityContent() {
  const { data, isPending, isError, error, refetch } = useGetActivity();
  const activities = data?.activities;

  useActivityAddedEvents();

  if (isPending) return <ActivitySkeleton />;

  if (isError) {
    return (
      <div className="flex grow flex-col items-center justify-center p-4">
        <ErrorFallback error={error} onRetry={() => refetch()} />
      </div>
    );
  }

  if (!activities || activities.length === 0) return <ActivityEmptyState />;

  return (
    <div className="grow overflow-y-auto bg-background px-4 py-5">
      <div className="mx-auto flex max-w-3xl flex-col gap-6">
        {groupActivitiesByDay(activities).map((group) => (
          <section key={group.label}>
            <ActivityGroupHeader count={group.items.length}>
              {group.label}
            </ActivityGroupHeader>
            <ActivityGroupList>
              {group.items.map((activity) => (
                <ActivityRow key={activity.id} activity={activity}>
                  <ActivityLeadingIcon activity={activity} />
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <ActivitySummary activity={activity} />
                    <ActivityMoveLocations activity={activity}>
                      <ActivityLocation activity={activity} />
                    </ActivityMoveLocations>
                    <ActivitySyncSummary activity={activity} />
                    <ActivityContext activity={activity} />
                  </div>
                </ActivityRow>
              ))}
            </ActivityGroupList>
          </section>
        ))}
        {data.nextCursor && (
          <p className="text-center text-xs text-muted-foreground">
            Showing your {activities.length} most recent events.
          </p>
        )}
      </div>
    </div>
  );
}
