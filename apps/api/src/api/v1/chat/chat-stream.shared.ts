import type { Response } from "express";
import { CHAT_HEARTBEAT_INTERVAL } from "../../../config/constants.js";

export const openEventStream = (res: Response) => {
  res.status(200).set({
    "Content-Type": "text/event-stream; charset=utf-8",
    "Cache-Control": "no-cache, no-transform",
    Connection: "keep-alive",
    "X-Accel-Buffering": "no",
  });
  res.flushHeaders();

  const writable = () => !res.writableEnded && !res.destroyed;
  const heartbeat = setInterval(() => {
    if (writable()) res.write(": ping\n\n");
  }, CHAT_HEARTBEAT_INTERVAL);

  return {
    send: (event: string, data: unknown) => {
      if (writable()) res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
    },
    close: () => {
      clearInterval(heartbeat);
      if (writable()) res.end();
    },
  };
};
