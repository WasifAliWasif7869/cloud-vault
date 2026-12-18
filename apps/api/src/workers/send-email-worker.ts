import { Worker } from "bullmq";
import type { SendEmailPayload } from "../lib/emails/email-templates.js";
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
  console.info(`Sent "${job.data.name}" email to ${job.data.to}`);
});

sendEmailWorker.on("failed", (job, error) => {
  console.error(`Failed to send "${job?.data.name}" email to ${job?.data.to}:`, error);
});
