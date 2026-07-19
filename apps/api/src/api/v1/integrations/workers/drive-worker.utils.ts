import { gaxios } from "google-auth-library";
import { config } from "../../../../config/index.js";

const TEN_MIN_MS = 10 * 60 * 1000;
const BACKOFF_BASE_MS = TEN_MIN_MS / 2 ** 5;

export const driveWorkerOptions = {
  connection: { host: config.redisHost, port: config.redisPort },
  settings: {
    backoffStrategy: (attemptsMade: number, _type: string | undefined, error: Error | undefined) => {
      if (error instanceof gaxios.GaxiosError && error.status === 429) {
        return Math.min(BACKOFF_BASE_MS * 2 ** attemptsMade, TEN_MIN_MS);
      }
      return 10;
    },
  },
};
