import z from "zod";

export const rbiInputEventSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("mouseMove"), x: z.number(), y: z.number() }),
  z.object({
    type: z.literal("mouseClick"),
    down: z.boolean(),
    button: z.enum(["left", "middle", "right"]),
    x: z.number(),
    y: z.number(),
  }),
  z.object({
    type: z.literal("mouseWheel"),
    x: z.number(),
    y: z.number(),
    deltaX: z.number(),
    deltaY: z.number(),
  }),
  z.object({
    type: z.literal("keyEvent"),
    down: z.boolean(),
    key: z.string(),
    keyCode: z.number(),
  }),
  z.object({ type: z.literal("navigate"), url: z.url() }),
]);

export type RbiInputEvent = z.infer<typeof rbiInputEventSchema>;
