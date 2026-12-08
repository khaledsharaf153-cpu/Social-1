import type { userRoleEnum } from "../commen/enums/user.enum.js";
import type { NextFunction, Request, Response } from "express";
import { ForbiddenExceptions } from "../commen/types/exceptions.js";

export function authorization(role: userRoleEnum) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (req.user.role < role) throw new ForbiddenExceptions();
    next();
  };
}
