import { NotFoundException } from "../commen/types/exceptions.js";
export function notFoundMiddleware(req, res) {
    throw new NotFoundException();
}
