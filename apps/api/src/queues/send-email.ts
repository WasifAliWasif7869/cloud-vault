import { type JobsOptions, Queue } from "bullmq";
import type { SendEmailPayload } from "../lib/emails/email-templates.js";
import { defaultQueueConfig } from "./queue.config.js";

export const sendEmailQueue = new Queue<SendEmailPayload>("sendEmail", {
  ...defaultQueueConfig,
  defaultJobOptions: {
    ...defaultQueueConfig.defaultJobOptions,
    attempts: 5,
    backoff: { type: "exponential", delay: 5000 },
  },
});

export const queueEmail = async (payload: SendEmailPayload, options?: JobsOptions) => {
  await sendEmailQueue.add(payload.name, payload, options);
};
