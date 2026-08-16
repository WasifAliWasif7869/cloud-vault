import { Worker } from "bullmq";
import { config } from "../config/index.js";
import type { SendEmailPayload } from "../lib/emails/email-templates.js";
import { sendMail } from "../lib/resend-mail.js";

const sendEmailWorker = new Worker<SendEmailPayload>(
  "sendEmail",
  async (job) => {
    await sendMail(job.data);
  },
  {
    connection: { host: config.redisHost, port: config.redisPort },
    concurrency: 5,
  },
);

sendEmailWorker.on("completed", (job) => {
  console.info(`Sent "${job.data.name}" email to ${job.data.to}`);
});

sendEmailWorker.on("failed", (job, error) => {
  console.error(`Failed to send "${job?.data.name}" email to ${job?.data.to}:`, error);
});
