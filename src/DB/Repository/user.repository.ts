import type { IUser } from "../../commen/interface/user.interface.js";
import { userModel } from "../model/user.model.js";
import { DBRepository } from "./base.repository.js";

export class UserRepository extends DBRepository<IUser> {
  constructor() {
    super(userModel);
  }
}

export default new UserRepository();
