import type { JwtPayload } from "jsonwebtoken";
import {
  JWT_ACCESS_EXPIRES_IN,
  JWT_REFRESH_EXPIRES_IN,
} from "../../config/config.js";
import { BadRequestException } from "../../commen/types/exceptions.js";
import type { TokneService } from "../../commen/Tokens/token.service.js";
import tokenService from "../../commen/Tokens/token.service.js";
import type { userRoleEnum } from "../../commen/enums/user.enum.js";
import { decryptValue } from "../../security/encryption.js";
import type { HUser, IUser } from "../../commen/interface/user.interface.js";
import type { CacheService } from "../../commen/cache/cache.service.js";
import cacheService from "../../commen/cache/cache.service.js";
import type { HydratedDocument } from "mongoose";
import type { S3Service } from "../../commen/S3_Service/s3.service.js";
import s3Service from "../../commen/S3_Service/s3.service.js";
import type { multerFileType } from "../../commen/types/multer.type.js";

export class UserService {
  private _tokenService: TokneService;
  private _cacheService: CacheService;
  private _s3Service: S3Service;

  constructor() {
    this._tokenService = tokenService;
    this._cacheService = cacheService;
    this._s3Service = s3Service;
  }

  async rotateToken(payload: JwtPayload) {
    const tokenExpiryDate = payload.iat! + JWT_ACCESS_EXPIRES_IN;
    if (tokenExpiryDate > Date.now() / 1000) {
      throw new BadRequestException({ message: "Old token still valid" });
    }

    const tokens = this._tokenService.createLoginTokens({
      user: { id: payload.sub!, role: Number(payload.aud![0]) as userRoleEnum },
      refreshTokenExpiresIn:
        JWT_REFRESH_EXPIRES_IN - Math.ceil(Date.now() / 1000 - payload.iat!),
    });

    await this._tokenService.revokeToken(payload);
    return tokens;
  }

  getUserProfile(user: HUser) {
    const { id, _id, password, confirmEmail, ...result } = user.toObject();
    result.phoneNumber = decryptValue(result.phoneNumber);
    return result;
  }

  async logout(payload: JwtPayload) {
    await this._tokenService.revokeToken(payload);
  }

  async logoutAll(user: HydratedDocument<IUser>, payload: JwtPayload) {
    user.changeCredentialTime = Date.now() as unknown as string;
    await user.save();
    const userKeys = await this._cacheService.getAllKeys(
      this._cacheService.getUserRevokeTokenKeyPrefix(payload),
    );
    await this._cacheService.deleteCacheValue(userKeys);
  }

  async uploadProfilePic({
    file,
    user,
  }: {
    file: multerFileType;
    user: HUser;
  }) {
    const path = await this._s3Service.uploadLargeAsset({ file, user });
    if (user.profilePicPath?.length) {
      await this._s3Service.deleteAsset({ Key: user.profilePicPath });
    }

    user.profilePicPath = path as string;
    await user.save();
  }

  async uploadCoverPics({
    files,
    user,
  }: {
    files: multerFileType[];
    user: HUser;
  }) {
    const paths = await this._s3Service.uploadLargeAssets({ files, user });
    if (user.coverPicsPath?.length) {
      await this._s3Service.deleteAssets({ Keys: user.coverPicsPath });
    }

    user.coverPicsPath = paths as string[];
    await user.save();
  }
}

export default new UserService();
