import { tokenTypeEnum } from "../commen/enums/token.enum.js";
import { UnauthorizedException } from "../commen/types/exceptions.js";
import tokenService from "../commen/Tokens/token.service.js";
import cacheService from "../commen/cache/cache.service.js";
export function auth(tokenType = tokenTypeEnum.ACCESS) {
    return async (req, res, next) => {
        const token = req.headers.authorization;
        if (!token || !token.startsWith("Bearer ")) {
            throw new UnauthorizedException();
        }
        const { user, payload } = await tokenService.checkToken(token.split(" ")[1], tokenType);
        if (await cacheService.isExists(cacheService.getUserRevokeTokenKey(payload))) {
            throw new UnauthorizedException({ message: "You need to login" });
        }
        if (payload.iat < (Number(user.changeCredentialTime) / 1000)) {
            throw new UnauthorizedException({ message: "You need to login" });
        }
        req.user = user;
        req.payload = payload;
        next();
    };
}
