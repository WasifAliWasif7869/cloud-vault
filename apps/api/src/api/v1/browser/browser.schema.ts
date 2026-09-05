import z from "zod";

export const connectBrowserSchema = z.object({
  sdp: z.object(
    {
      type: z.enum(["offer", "answer", "pranswer", "rollback"], { error: "sdp.type is invalid" }),
      sdp: z.string({ error: "sdp.sdp is required" }).min(1, "sdp.sdp is required"),
    },
    { error: "sdp is required" },
  ),
});

export type ConnectBrowserParams = z.infer<typeof connectBrowserSchema>;
