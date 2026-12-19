import { Worker } from "bullmq";
import type { SendEmailPayload } from "../lib/emails/email-templates.js";
import { logger } from "../lib/logger.js";
import { sendMail } from "../lib/resend-mail.js";
import { workerConfig } from "../queues/queue.config.js";

const sendEmailWorker = new Worker<SendEmailPayload>(
  "sendEmail",
  async (job) => {
    await sendMail(job.data);
  },
  workerConfig({ concurrency: 5 }),
);

sendEmailWorker.on("completed", (job) => {
  logger.info({ template: job.data.name, to: job.data.to }, "Email sent");
});

sendEmailWorker.on("failed", (job, error) => {
  logger.error({ err: error, template: job?.data.name, to: job?.data.to }, "Failed to send email");
});
