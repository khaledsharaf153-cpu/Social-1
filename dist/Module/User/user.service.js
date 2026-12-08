import { JWT_ACCESS_EXPIRES_IN, JWT_REFRESH_EXPIRES_IN, } from "../../config/config.js";
import { BadRequestException } from "../../commen/types/exceptions.js";
import tokenService from "../../commen/Tokens/token.service.js";
import { decryptValue } from "../../security/encryption.js";
import cacheService from "../../commen/cache/cache.service.js";
import s3Service from "../../commen/S3_Service/s3.service.js";
export class UserService {
    _tokenService;
    _cacheService;
    _s3Service;
    constructor() {
        this._tokenService = tokenService;
        this._cacheService = cacheService;
        this._s3Service = s3Service;
    }
    async rotateToken(payload) {
        const tokenExpiryDate = payload.iat + JWT_ACCESS_EXPIRES_IN;
        if (tokenExpiryDate > Date.now() / 1000) {
            throw new BadRequestException({ message: "Old token still valid" });
        }
        const tokens = this._tokenService.createLoginTokens({
            user: { id: payload.sub, role: Number(payload.aud[0]) },
            refreshTokenExpiresIn: JWT_REFRESH_EXPIRES_IN - Math.ceil(Date.now() / 1000 - payload.iat),
        });
        await this._tokenService.revokeToken(payload);
        return tokens;
    }
    getUserProfile(user) {
        const { id, _id, password, confirmEmail, ...result } = user.toObject();
        result.phoneNumber = decryptValue(result.phoneNumber);
        return result;
    }
    async logout(payload) {
        await this._tokenService.revokeToken(payload);
    }
    async logoutAll(user, payload) {
        user.changeCredentialTime = Date.now();
        await user.save();
        const userKeys = await this._cacheService.getAllKeys(this._cacheService.getUserRevokeTokenKeyPrefix(payload));
        await this._cacheService.deleteCacheValue(userKeys);
    }
    async uploadProfilePic({ file, user, }) {
        const path = await this._s3Service.uploadLargeAsset({ file, user });
        user.profilePicPath = path;
        await user.save();
    }
    async uploadCoverPics({ files, user, }) {
        const paths = await this._s3Service.uploadLargeAssets({ files, user });
        user.coverPicsPath = paths;
        await user.save();
    }
}
export default new UserService();
