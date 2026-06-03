import { gaxios } from "google-auth-library";
import { config } from "../config/index.js";

const TEN_MIN_MS = 10 * 60 * 1000;
// Base chosen so attempt 5 lands exactly at the 10-min cap: 10min / 2^5 ≈ 18 750ms.
const BACKOFF_BASE_MS = TEN_MIN_MS / 2 ** 5;

export const driveWorkerOptions = {
  connection: { host: config.redisHost, port: config.redisPort },
  settings: {
    backoffStrategy: (attemptsMade: number, _type: string | undefined, error: Error | undefined) => {
      if (error instanceof gaxios.GaxiosError && error.status === 429) {
        // Exponential backoff: ~37s → 1.25min → 2.5min → 5min → 10min, capped at 10 min.
        return Math.min(BACKOFF_BASE_MS * 2 ** attemptsMade, TEN_MIN_MS);
      }
      return 10;
    },
  },
};
