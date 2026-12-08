import type { Request, Response, NextFunction } from "express";
import type { AppException } from "../commen/types/error.type.js";

export function GlobalErrorHandler(
  error: AppException,
  req: Request,
  res: Response,
  next: NextFunction,
) {
  res.status(error.statusCode || 500).json({
    errMsg: error.message,
    errStack: error.stack,
    extra: error.cause,
  });
}
