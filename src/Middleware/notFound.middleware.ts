import type { Request, Response } from "express";
import { NotFoundException } from "../commen/types/exceptions.js";

export function notFoundMiddleware(req: Request, res: Response) {
  throw new NotFoundException();
}
