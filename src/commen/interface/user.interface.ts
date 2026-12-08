import type { HydratedDocument } from "mongoose";
import type {
  userGenderEnum,
  userProviderEnum,
  userRoleEnum,
} from "../enums/user.enum.js";

export interface IUser {
  id: string;
  username: string;
  firstname: string;
  lastname: string;
  email: string;
  password: string;
  gender: userGenderEnum;
  role: userRoleEnum;
  phoneNumber: string;
  DOB: string;
  profilePicPath: string;
  coverPicsPath: string[];
  confirmEmail: boolean;
  provider: userProviderEnum;
  deletedAt: string;
  changeCredentialTime: string;
}

export type HUser = HydratedDocument<IUser>;
