"use client";

import { BanIcon } from "lucide-react";
import { formatDate } from "@/lib/date";
import { useUserDetail } from "../../hooks/use-user-detail";

export default function SuspensionNotice() {
  const { data } = useUserDetail();
  const user = data?.user;
  if (!user?.suspendedAt) return null;

  return (
    <div
      role="status"
      className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive-text"
    >
      <BanIcon className="mt-0.5 size-4 shrink-0" />
      <span className="text-pretty">
        Suspended on {formatDate(user.suspendedAt, "MMM d, yyyy, h:mm a")}
        {user.suspendedReason ? `: ${user.suspendedReason}` : "."}
      </span>
    </div>
  );
}
