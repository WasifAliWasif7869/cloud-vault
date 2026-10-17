"use client";

import ErrorFallback from "@/components/shared/error-fallback";
import { useNotificationPreferences } from "../../hooks/use-notification-preferences";
import NotificationCategoryCard from "./notification-category-card";
import NotificationsSkeleton from "./notifications-skeleton";

export default function NotificationsSectionBody() {
  const { data, isPending, isError, error, refetch } =
    useNotificationPreferences();

  if (isPending) return <NotificationsSkeleton />;

  if (isError) return <ErrorFallback error={error} onRetry={() => refetch()} />;

  return (
    <div className="flex flex-col gap-4">
      {data.categories.map((category) => (
        <NotificationCategoryCard key={category.id} category={category} />
      ))}
    </div>
  );
}
