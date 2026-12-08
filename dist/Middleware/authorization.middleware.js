import { ForbiddenExceptions } from "../commen/types/exceptions.js";
export function authorization(role) {
    return (req, res, next) => {
        if (req.user.role < role)
            throw new ForbiddenExceptions();
        next();
    };
}
