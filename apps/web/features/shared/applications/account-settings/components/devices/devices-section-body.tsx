"use client";

import ErrorFallback from "@/components/shared/error-fallback";
import { useGetSessions } from "../../hooks/use-get-sessions";
import { useSessionAddedEvents } from "../../hooks/use-session-added-events";
import { useSessionsRevokedEvents } from "../../hooks/use-sessions-revoked-events";
import RevokeAllSessionsButton from "./revoke-all-sessions-button";
import RevokeSessionButton from "./revoke-session-button";
import SessionCard from "./session-card";
import SessionsEmptyState from "./sessions-empty-state";
import SessionsSkeleton from "./sessions-skeleton";

export default function DevicesSectionBody() {
  const { data, isPending, isError, error, refetch } = useGetSessions();
  const sessions = data?.sessions;

  useSessionAddedEvents();
  useSessionsRevokedEvents();

  if (isPending) return <SessionsSkeleton />;

  if (isError) return <ErrorFallback error={error} onRetry={() => refetch()} />;

  if (!sessions || sessions.length === 0) return <SessionsEmptyState />;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3">
        {sessions.map((session) => (
          <SessionCard key={session.sessionId} session={session}>
            <RevokeSessionButton sessionId={session.sessionId} />
          </SessionCard>
        ))}
      </div>
      <RevokeAllSessionsButton />
    </div>
  );
}
