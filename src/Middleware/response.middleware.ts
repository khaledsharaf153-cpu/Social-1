import type { Request, Response, NextFunction } from "express";
import type { IResponse } from "../commen/types/interface.js";

export const responseFormatter = (controllerFn: Function) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const {
      statusCode = 200,
      message = "done",
      data,
    }: IResponse<any> = (await controllerFn(req, res, next)) || {};

    if (res.headersSent) return;

    return res.status(statusCode).json({ message, data });
  };
};
