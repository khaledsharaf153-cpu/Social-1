import { GetObjectCommand, ObjectCannedACL, PutObjectCommand, S3Client, } from "@aws-sdk/client-s3";
import { APP_NAME, S3_ACCESS_KEY_ID, S3_ACCESS_SECRET_KEY, S3_BUCKET_NAME, S3_REGION, } from "../../config/config.js";
import { randomUUID } from "node:crypto";
import { Upload } from "@aws-sdk/lib-storage";
export class S3Service {
    _client;
    constructor() {
        this._client = new S3Client({
            region: S3_REGION,
            credentials: {
                accessKeyId: S3_ACCESS_KEY_ID,
                secretAccessKey: S3_ACCESS_SECRET_KEY,
            },
        });
    }
    _getAssetKey({ path, file }) {
        return `${APP_NAME}-${path}-${randomUUID()}-${file.originalname}`;
    }
    _getPath({ user, pathType }) {
        return `${user.id}-${pathType}`;
    }
    async uploadLargeAsset({ file, user, Bucket = S3_BUCKET_NAME, ACL = ObjectCannedACL.private, pathType = "profilePicPath", }) {
        const parallelUploads3 = new Upload({
            client: this._client,
            params: {
                Bucket,
                Key: this._getAssetKey({
                    path: this._getPath({ user, pathType }),
                    file,
                }),
                Body: file.buffer,
                ContentType: file.mimetype,
                ACL,
            },
            queueSize: 4,
            partSize: 5 * 1024 * 1024,
        });
        parallelUploads3.on("httpUploadProgress", (progress) => {
            console.log(progress.loaded);
        });
        const result = await parallelUploads3.done();
        return result.Key;
    }
    async uploadLargeAssets({ files, user, Bucket = S3_BUCKET_NAME, ACL = ObjectCannedACL.private, }) {
        const Keys = await Promise.all(files.map((file) => this.uploadLargeAsset({
            file,
            user,
            pathType: "coverPicsPaths",
            Bucket,
            ACL,
        })));
        return Keys;
    }
    async GetAsset({ Bucket = S3_BUCKET_NAME, Key, }) {
        const command = new GetObjectCommand({
            Bucket,
            Key,
        });
        await this._client.send(command);
        return command.input.Key;
    }
}
export default new S3Service();
