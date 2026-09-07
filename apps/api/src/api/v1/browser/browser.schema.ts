import z from "zod";

const sessionId = z.string({ error: "sessionId is required" }).uuid("sessionId must be a session identifier");

export const sessionParamsSchema = z.object({ sessionId });

export const connectTransportSchema = z.object({
  sessionId,
  dtlsParameters: z.record(z.string(), z.unknown(), { error: "dtlsParameters is required" }),
});

export const consumeSchema = z.object({
  sessionId,
  rtpCapabilities: z.record(z.string(), z.unknown(), { error: "rtpCapabilities is required" }),
});

export const resumeConsumerSchema = z.object({
  sessionId,
  consumerId: z.string({ error: "consumerId is required" }).min(1),
});

export type SessionParams = z.infer<typeof sessionParamsSchema>;
export type ConnectTransportParams = z.infer<typeof connectTransportSchema>;
export type ConsumeParams = z.infer<typeof consumeSchema>;
export type ResumeConsumerParams = z.infer<typeof resumeConsumerSchema>;
