"use client";

import { Skeleton } from "@cloudvault/ui/components/skeleton";
import {
  ActivityIcon,
  BanIcon,
  CircleDollarSignIcon,
  CloudIcon,
  CreditCardIcon,
  DatabaseIcon,
  FileWarningIcon,
  HardDriveIcon,
  ListChecksIcon,
  MessagesSquareIcon,
  UserPlusIcon,
  UsersIcon,
} from "lucide-react";
import ErrorFallback from "@/components/shared/error-fallback";
import { formatAmount, formatBytes, formatNumber } from "@/lib/format";
import { useOverview } from "../hooks/use-overview";
import { share, TILE_GRID } from "../lib/overview";
import StatTile from "./stat-tile";

export default function OverviewTiles() {
  const { data, isPending, error, refetch } = useOverview();

  if (error) return <ErrorFallback error={error} onRetry={() => refetch()} />;

  if (isPending) {
    return (
      <div className={TILE_GRID}>
        {Array.from({ length: 12 }, (_, index) => (
          <Skeleton key={index} className="h-28 rounded-xl" />
        ))}
      </div>
    );
  }

  const { users, revenue, storage, processing, queues } = data;
  const saved = storage.userBytes - storage.physicalBytes;

  return (
    <div className={TILE_GRID}>
      <StatTile
        label="Users"
        value={formatNumber(users.total)}
        hint={`${formatNumber(users.admins)} ${users.admins === 1 ? "admin" : "admins"}`}
        icon={UsersIcon}
      />
      <StatTile
        label="New this week"
        value={formatNumber(users.new7d)}
        hint={`${formatNumber(users.new30d)} in the last 30 days`}
        icon={UserPlusIcon}
        trend={users.new7d > 0 ? "up" : "flat"}
      />
      <StatTile
        label="Suspended"
        value={formatNumber(users.suspended)}
        hint={`${share(users.suspended, users.total)}% of all accounts`}
        icon={BanIcon}
      />
      <StatTile
        label="Paying"
        value={formatNumber(revenue.paying)}
        hint={`${share(revenue.paying, users.total)}% of users are on a paid plan`}
        icon={CreditCardIcon}
      />
      <StatTile
        label="Monthly revenue"
        value={formatAmount(revenue.monthly)}
        hint="Estimate from active subscriptions"
        icon={CircleDollarSignIcon}
      />
      <StatTile
        label="Storage used"
        value={formatBytes(storage.physicalBytes)}
        hint={`${formatNumber(storage.physicalFiles)} unique objects in the bucket`}
        icon={HardDriveIcon}
      />
      <StatTile
        label="Logical storage"
        value={formatBytes(storage.userBytes)}
        hint={
          saved > 0
            ? `${formatNumber(storage.userFiles)} files · ${formatBytes(saved)} saved by dedup`
            : `${formatNumber(storage.userFiles)} files across all vaults`
        }
        icon={DatabaseIcon}
      />
      <StatTile
        label="Processing failed"
        value={formatNumber(processing.failed)}
        hint={`${formatNumber(processing.inProgress)} in progress`}
        icon={FileWarningIcon}
        trend={processing.failed > 0 ? "down" : "flat"}
      />
      <StatTile
        label="Failed jobs"
        value={formatNumber(queues.failed)}
        hint="Across all background queues"
        icon={ListChecksIcon}
        trend={queues.failed > 0 ? "down" : "flat"}
      />
      <StatTile
        label="Jobs running"
        value={formatNumber(queues.active)}
        hint={`${formatNumber(queues.waiting)} waiting or delayed`}
        icon={ActivityIcon}
      />
      <StatTile
        label="Drive connections"
        value={formatNumber(data.driveConnections)}
        hint="Linked Google Drive accounts"
        icon={CloudIcon}
      />
      <StatTile
        label="Chats"
        value={formatNumber(data.chats)}
        hint="AI conversations across all users"
        icon={MessagesSquareIcon}
      />
    </div>
  );
}
