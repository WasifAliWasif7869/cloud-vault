"use client";

import SectionCard from "@/components/shared/section-card";
import { QUOTA_KEYS } from "@/features/shared/lib/limits";
import { useUserDetail } from "../../hooks/use-user-detail";
import UsageRow from "./usage-row";

export default function UsageCard() {
  const { data } = useUserDetail();
  if (!data) return null;

  return (
    <SectionCard title="Usage today" description="Counters reset at midnight UTC.">
      <ul className="flex flex-col gap-4">
        {QUOTA_KEYS.map((key) => (
          <UsageRow
            key={key}
            quota={key}
            used={data.usageToday[key] ?? 0}
            limit={data.limits[key]}
          />
        ))}
      </ul>
    </SectionCard>
  );
}
