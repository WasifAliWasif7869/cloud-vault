"use client";

import { MonitorOffIcon } from "lucide-react";
import EmptyState from "@/components/shared/empty-state";
import SectionCard from "@/components/shared/section-card";
import { useUserDetail } from "../../hooks/use-user-detail";
import SessionRow from "./session-row";

export default function SessionsCard() {
  const { data } = useUserDetail();
  if (!data) return null;

  return (
    <SectionCard
      title="Signed-in devices"
      description={`${data.sessions.length} active ${data.sessions.length === 1 ? "session" : "sessions"}`}
    >
      {data.sessions.length === 0 ? (
        <EmptyState
          icon={<MonitorOffIcon />}
          title="Not signed in anywhere"
          className="py-6"
        />
      ) : (
        <ul className="flex max-h-96 flex-col divide-y divide-border overflow-y-auto">
          {data.sessions.map((session) => (
            <SessionRow key={session.sessionId} session={session} />
          ))}
        </ul>
      )}
    </SectionCard>
  );
}
