import type { NextFunction, Request, Response } from "express";
import { AppError } from "../lib/app-error.js";

export const errorMiddleware = (err: unknown, req: Request, res: Response, _next: NextFunction): void => {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ success: false, message: err.message });
    return;
  }

  const message = err instanceof Error ? err.message : "Internal Server Error";
  req.log.error({ err }, "Unhandled request error");
  res.status(500).json({ success: false, message });
};
