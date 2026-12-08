import { client } from "../../DB/redis.connection.js";
export class CacheService {
    async setCacheValue(key, value, options = { expiration: { type: "EX", value: 100 } }) {
        if (typeof value === "object") {
            value = JSON.stringify(value);
        }
        return await client.set(key, value, options);
    }
    async getCacheValue(key) {
        let result;
        try {
            result = await client.get(key);
            return JSON.parse(result);
        }
        catch (error) {
            return result;
        }
    }
    async ttl(key) {
        return await client.ttl(key);
    }
    async setKeyttl(key, ttl) {
        return await client.expire(key, ttl);
    }
    async isExists(keys) {
        return await client.exists(keys);
    }
    async updateCacheValue(key, value, options = { expiration: { type: "EX", value: 100 } }) {
        const exists = await this.isExists(key);
        if (!exists) {
            return 0;
        }
        return await this.setCacheValue(key, value, options);
    }
    async deleteCacheValue(keys) {
        return await client.del(keys);
    }
    getUserRevokeTokenKey(payload) {
        return `user: ${payload.sub} revokeToken: ${payload.jti}`;
    }
    async getAllKeys(prefix) {
        return await client.keys(`${prefix}*`);
    }
    getUserRevokeTokenKeyPrefix(payload) {
        return `user: ${payload.sub} revokeToken: `;
    }
    getEmailBaseKey(email) {
        return `user: ${email}`;
    }
    getEmailKey(email, subject) {
        return `${this.getEmailBaseKey(email)} ${subject}`;
    }
    getEmailTrialsKey(email, subject) {
        return `${this.getEmailBaseKey(email)} ${subject} trials`;
    }
    getEmailBanKey(email, subject) {
        return `${this.getEmailBaseKey(email)} ${subject} ban`;
    }
    async incrKey(key, value = 1) {
        return await client.incrBy(key, value);
    }
}
export default new CacheService();
