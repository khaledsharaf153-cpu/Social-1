import jwt, { type JwtPayload, type SignOptions } from "jsonwebtoken";
import { userRoleEnum } from "../enums/user.enum.js";
import {
  JWT_ACCESS_EXPIRES_IN,
  JWT_ADMIN_ACCESS_SIGNATURE,
  JWT_ADMIN_REFRESH_SIGNATURE,
  JWT_REFRESH_EXPIRES_IN,
  JWT_USER_ACCESS_SIGNATURE,
  JWT_USER_REFRESH_SIGNATURE,
} from "../../config/config.js";
import { randomUUID } from "node:crypto";
import type { IUser } from "../interface/user.interface.js";
import { tokenTypeEnum } from "../enums/token.enum.js";
import type { UserRepository } from "../../DB/Repository/user.repository.js";
import userRepository from "../../DB/Repository/user.repository.js";
import { UnauthorizedException } from "../types/exceptions.js";
import type { CacheService } from "../cache/cache.service.js";
import cacheService from "../cache/cache.service.js";

export class TokneService {
  private _userRepo: UserRepository;
  private _cacheService: CacheService;

  constructor() {
    this._userRepo = userRepository;
    this._cacheService = cacheService;
  }

  signToken({
    payload = {},
    signature,
    options,
  }: {
    payload?: object;
    signature: string;
    options: SignOptions;
  }) {
    return jwt.sign(payload, signature, options);
  }

  verifyToken(token: string, signature: string) {
    return jwt.verify(token, signature);
  }

  decodeToken(token: string): JwtPayload {
    return jwt.decode(token) as JwtPayload;
  }

  getTokensSignatures(userRole = userRoleEnum.USER) {
    let signatures: { accessSignature: string; refreshSignature: string } = {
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

  createLoginTokens({
    user,
    options,
    refreshTokenExpiresIn = JWT_REFRESH_EXPIRES_IN,
  }: {
    user: { id: string; role: userRoleEnum };
    options?: SignOptions;
    refreshTokenExpiresIn?: number;
  }) {
    const { accessSignature, refreshSignature } = this.getTokensSignatures(
      user.role,
    );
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

  async checkToken(token: string, tokenType: tokenTypeEnum) {
    const payload = this.decodeToken(token);
    const { accessSignature, refreshSignature } = this.getTokensSignatures(
      payload.aud![0] as any,
    );

    this.verifyToken(
      token,
      tokenType === tokenTypeEnum.ACCESS ? accessSignature : refreshSignature,
    );

    const user = await this._userRepo.findOneById({ id: payload.sub! });

    if (!user) {
      throw new UnauthorizedException({ message: "Invalid email or password" });
    }

    return { user, payload };
  }

  async revokeToken(payload: JwtPayload) {
    const tokenExpiryDate = payload.iat! + JWT_REFRESH_EXPIRES_IN;

    await this._cacheService.setCacheValue(
      this._cacheService.getUserRevokeTokenKey(payload),
      payload.jti!,
      {
        expiration: {
          type: "EX",
          value: Math.ceil(tokenExpiryDate - Date.now() / 1000),
        },
      },
    );
  }
}

export default new TokneService();
