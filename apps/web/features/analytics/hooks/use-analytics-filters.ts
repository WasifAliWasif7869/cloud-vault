import { parseAsStringLiteral, useQueryState } from "nuqs";
import { TIMELINE_PERIODS } from "../lib/analytics";

const PERIOD_VALUES = TIMELINE_PERIODS.map((period) => period.value);

export const useAnalyticsFilters = () => {
  const [period, setPeriod] = useQueryState(
    "period",
    parseAsStringLiteral(PERIOD_VALUES).withDefault("30d"),
  );

  return { filters: { period }, setPeriod };
};
