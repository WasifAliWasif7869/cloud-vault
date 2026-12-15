import { UnrecoverableError } from "bullmq";
import { requireEnv } from "./src/config.ts";
import { type MediaProcessingJob, REMOTE_EVENT_PREFIX, type RemoteEvent } from "./src/jobs.ts";
import { runMediaJob } from "./src/pipeline.ts";

const emit = (event: RemoteEvent) => process.stdout.write(`${REMOTE_EVENT_PREFIX}${JSON.stringify(event)}\n`);

try {
  const job = JSON.parse(requireEnv("MEDIA_JOB")) as MediaProcessingJob;
  const meta = await runMediaJob(job, (percent) => emit({ type: "progress", percent }));
  emit({ type: "result", meta });
} catch (error) {
  emit({ type: "error", message: (error as Error).message, unrecoverable: error instanceof UnrecoverableError });
  process.exitCode = 1;
}
