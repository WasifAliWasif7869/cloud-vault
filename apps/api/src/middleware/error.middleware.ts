import type { NextFunction, Request, Response } from "express";

export const errorMiddleware = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  const message = err instanceof Error ? err.message : "Internal Server Error";
  console.error(err);
  res.status(500).json({ success: false, message });
};
