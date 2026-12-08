import jwt, {} from "jsonwebtoken";
import { userRoleEnum } from "../enums/user.enum.js";
import { JWT_ACCESS_EXPIRES_IN, JWT_ADMIN_ACCESS_SIGNATURE, JWT_ADMIN_REFRESH_SIGNATURE, JWT_REFRESH_EXPIRES_IN, JWT_USER_ACCESS_SIGNATURE, JWT_USER_REFRESH_SIGNATURE, } from "../../config/config.js";
import { randomUUID } from "node:crypto";
import { tokenTypeEnum } from "../enums/token.enum.js";
import userRepository from "../../DB/Repository/user.repository.js";
import { UnauthorizedException } from "../types/exceptions.js";
import cacheService from "../cache/cache.service.js";
export class TokneService {
    _userRepo;
    _cacheService;
    constructor() {
        this._userRepo = userRepository;
        this._cacheService = cacheService;
    }
    signToken({ payload = {}, signature, options, }) {
        return jwt.sign(payload, signature, options);
    }
    verifyToken(token, signature) {
        return jwt.verify(token, signature);
    }
    decodeToken(token) {
        return jwt.decode(token);
    }
    getTokensSignatures(userRole = userRoleEnum.USER) {
        let signatures = {
            accessSignature: "",
            refreshSignature: "",
        };
        switch (userRole) {
            case userRoleEnum.USER:
                signatures.accessSignature = JWT_USER_ACCESS_SIGNATURE;
                signatures.refreshSignature = JWT_USER_REFRESH_SIGNATURE;
                break;
            case userRoleEnum.ADMIN:
                signatures.accessSignature = JWT_ADMIN_ACCESS_SIGNATURE;
                signatures.refreshSignature = JWT_ADMIN_REFRESH_SIGNATURE;
                break;
            default:
                break;
        }
        return signatures;
    }
    createLoginTokens({ user, options, refreshTokenExpiresIn = JWT_REFRESH_EXPIRES_IN, }) {
        const { accessSignature, refreshSignature } = this.getTokensSignatures(user.role);
        const jwtid = randomUUID();
        const accessToken = this.signToken({
            signature: accessSignature,
            options: {
                ...options,
                expiresIn: JWT_ACCESS_EXPIRES_IN,
                subject: user.id,
                audience: [String(user.role)],
                jwtid,
            },
        });
        const refreshToken = this.signToken({
            signature: refreshSignature,
            options: {
                ...options,
                expiresIn: refreshTokenExpiresIn,
                subject: user.id,
                audience: [String(user.role)],
                jwtid,
            },
        });
        return { accessToken, refreshToken };
    }
    async checkToken(token, tokenType) {
        const payload = this.decodeToken(token);
        const { accessSignature, refreshSignature } = this.getTokensSignatures(payload.aud[0]);
        this.verifyToken(token, tokenType === tokenTypeEnum.ACCESS ? accessSignature : refreshSignature);
        const user = await this._userRepo.findOneById({ id: payload.sub });
        if (!user) {
            throw new UnauthorizedException({ message: "Invalid email or password" });
        }
        return { user, payload };
    }
    async revokeToken(payload) {
        const tokenExpiryDate = payload.iat + JWT_REFRESH_EXPIRES_IN;
        await this._cacheService.setCacheValue(this._cacheService.getUserRevokeTokenKey(payload), payload.jti, {
            expiration: {
                type: "EX",
                value: Math.ceil(tokenExpiryDate - Date.now() / 1000),
            },
        });
    }
}
export default new TokneService();
