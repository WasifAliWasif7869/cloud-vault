import { parseAsStringLiteral, useQueryState } from "nuqs";
import { JOB_STATES } from "@/features/queues/lib/queues";

export const useJobState = () => {
  const [state] = useQueryState(
    "state",
    parseAsStringLiteral(JOB_STATES).withDefault("failed"),
  );
  return state;
};
