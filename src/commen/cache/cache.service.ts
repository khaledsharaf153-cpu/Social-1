import type { SetOptions } from "redis";
import { client } from "../../DB/redis.connection.js";
import type { JwtPayload } from "jsonwebtoken";

export class CacheService {
  async setCacheValue(
    key: string,
    value: string,
    options: SetOptions = { expiration: { type: "EX", value: 100 } },
  ) {
    if (typeof value === "object") {
      value = JSON.stringify(value);
    }

    return await client.set(key, value, options);
  }

  async getCacheValue(key: string) {
    let result;
    try {
      result = await client.get(key);
      return JSON.parse(result!);
    } catch (error) {
      return result;
    }
  }

  async ttl(key: string) {
    return await client.ttl(key);
  }

  async setKeyttl(key: string, ttl: number) {
    return await client.expire(key, ttl);
  }

  async isExists(keys: string | string[]) {
    return await client.exists(keys);
  }

  async updateCacheValue(
    key: string,
    value: string,
    options: SetOptions = { expiration: { type: "EX", value: 100 } },
  ) {
    const exists: number | null = await this.isExists(key);
    if (!exists) {
      return 0;
    }
    return await this.setCacheValue(key, value, options);
  }

  async deleteCacheValue(keys: string | string[]) {
    return await client.del(keys);
  }

  getUserRevokeTokenKey(payload: JwtPayload) {
    return `user: ${payload.sub} revokeToken: ${payload.jti}`;
  }

  async getAllKeys(prefix: string) {
    return await client.keys(`${prefix}*`);
  }

  getUserRevokeTokenKeyPrefix(payload: JwtPayload | string) {
    return `user: ${payload.sub} revokeToken: `;
  }

  getEmailBaseKey(email: string) {
    return `user: ${email}`;
  }

  getEmailKey(email: string, subject: string) {
    return `${this.getEmailBaseKey(email)} ${subject}`;
  }

  getEmailTrialsKey(email: string, subject: string) {
    return `${this.getEmailBaseKey(email)} ${subject} trials`;
  }

  getEmailBanKey(email: string, subject: string) {
    return `${this.getEmailBaseKey(email)} ${subject} ban`;
  }

  async incrKey(key: string, value: number = 1) {
    return await client.incrBy(key, value);
  }
}

export default new CacheService();
