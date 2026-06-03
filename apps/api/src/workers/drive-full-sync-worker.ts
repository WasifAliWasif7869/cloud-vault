import { Worker } from "bullmq";
import { runGoogleDriveFullSync } from "../api/v1/integrations/integrations.service.js";
import { config } from "../config/index.js";

const driveFullSycWorker = new Worker<{ userId: string }>(
  "driveFullSync",
  async (job) => {
    await runGoogleDriveFullSync(job.data.userId);
  },
  {
    connection: { host: config.redisHost, port: config.redisPort },
    settings: {
      backoffStrategy: (attemptsMade, _job, error) => {
        console.log(attemptsMade, error);
        return 10;
      },
    },
  },
);

driveFullSycWorker.on("completed", () => {
  console.info("Full Sync Successful");
});

driveFullSycWorker.on("failed", (_job, error) => {
  console.error(error);
});
