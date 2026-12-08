import { userModel } from "../model/user.model.js";
import { DBRepository } from "./base.repository.js";
export class UserRepository extends DBRepository {
    constructor() {
        super(userModel);
    }
}
export default new UserRepository();
