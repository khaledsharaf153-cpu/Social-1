import type { ZodType } from "zod";
import { BadRequestException } from "../commen/types/exceptions.js";
import type { NextFunction, Request, Response } from "express";

export function validationMiddleware(schema: ZodType) {
  return (req: Request, res: Response, next: NextFunction) => {
    const validatedData = schema.safeParse({
      body: req.body,
      params: req.params,
      query: req.query,
    });
    if (!validatedData.success) {
      throw new BadRequestException({
        cause: { issues: validatedData.error.issues },
      });
    }

    req.validatedData = validatedData.data;

    next();
  };
}
