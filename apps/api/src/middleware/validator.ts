import type { NextFunction, Request, Response } from "express";
import { ZodError, type ZodObject } from "zod";

export const validateSchema = (schema: ZodObject) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      req.body = await schema.parseAsync({ ...req.body, ...req.files, ...req.query });
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const errorMessages = error.issues.map((i) => i.message);
        return res.badRequest(`Invalid Payload: ${errorMessages}`);
      }
      res.internalServerError("An unexpected validation error occurred");
    }
  };
};
