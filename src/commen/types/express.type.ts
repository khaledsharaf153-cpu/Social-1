import type { JwtPayload } from "jsonwebtoken";
import type { HUser, IUser } from "../interface/user.interface.js";

declare module "express-serve-static-core" {
  interface Request {
    validatedData: any;
    user: HUser;
    payload: JwtPayload | object;
  }
}
