import { TZDate } from "@date-fns/tz";
import { addDays, addMonths, startOfDay, startOfMonth, subDays } from "date-fns";
import DocumentsModel from "../../../../db/models/documents.model.js";
import type { TimelinePeriod } from "../analytics.schema.js";
import { DEDUPE_BY_BLOB, storedFilesMatch } from "../analytics.shared.js";

type Granularity = "day" | "month";

const PERIOD_CONFIG: Record<TimelinePeriod, { days: number; granularity: Granularity }> = {
  "7d": { days: 7, granularity: "day" },
  "30d": { days: 30, granularity: "day" },
  "90d": { days: 90, granularity: "day" },
  "12m": { days: 365, granularity: "month" },
};

const startOfBucket = (date: Date, granularity: Granularity, timezone: string) => {
  const zoned = new TZDate(date.getTime(), timezone);
  return granularity === "month" ? startOfMonth(zoned) : startOfDay(zoned);
};

const advance = (date: Date, granularity: Granularity, timezone: string) => {
  const zoned = new TZDate(date.getTime(), timezone);
  return granularity === "month" ? addMonths(zoned, 1) : addDays(zoned, 1);
};

export const getIngestionTimeline = async (user: AuthUserType, period: TimelinePeriod, timezone: string) => {
  const { days, granularity } = PERIOD_CONFIG[period];
  const match = storedFilesMatch(user._id);
  const windowStart = startOfBucket(subDays(new Date(), days), granularity, timezone);

  const [buckets, baseline] = await Promise.all([
    DocumentsModel.aggregate<{ _id: Date; files: number; bytes: number }>([
      { $match: match },
      DEDUPE_BY_BLOB,
      { $match: { firstSeenAt: { $gte: windowStart } } },
      {
        $group: {
          _id: { $dateTrunc: { date: "$firstSeenAt", unit: granularity, timezone } },
          files: { $sum: "$documents" },
          bytes: { $sum: "$size" },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    DocumentsModel.aggregate<{ bytes: number }>([
      { $match: match },
      DEDUPE_BY_BLOB,
      { $match: { firstSeenAt: { $lt: windowStart } } },
      { $group: { _id: null, bytes: { $sum: "$size" } } },
    ]),
  ]);

  const byBucket = new Map(buckets.map((entry) => [entry._id.getTime(), entry]));
  const points: { date: string; files: number; bytes: number; cumulativeBytes: number }[] = [];

  let cumulativeBytes = baseline[0]?.bytes ?? 0;
  const end = startOfBucket(new Date(), granularity, timezone);

  for (
    let cursor: Date = windowStart;
    cursor.getTime() <= end.getTime();
    cursor = advance(cursor, granularity, timezone)
  ) {
    const entry = byBucket.get(cursor.getTime());
    cumulativeBytes += entry?.bytes ?? 0;
    points.push({
      date: cursor.toISOString(),
      files: entry?.files ?? 0,
      bytes: entry?.bytes ?? 0,
      cumulativeBytes,
    });
  }

  return { period, granularity, timezone, points };
};
