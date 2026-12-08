import {
  DeleteObjectCommand,
  DeleteObjectsCommand,
  GetObjectCommand,
  ListObjectsV2Command,
  ObjectCannedACL,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import {
  APP_NAME,
  S3_ACCESS_KEY_ID,
  S3_ACCESS_SECRET_KEY,
  S3_BUCKET_NAME,
  S3_REGION,
} from "../../config/config.js";
import type { multerFileType } from "../types/multer.type.js";
import { randomUUID } from "node:crypto";
import type { HUser } from "../interface/user.interface.js";
import { Upload } from "@aws-sdk/lib-storage";

export class S3Service {
  private readonly _client: S3Client;

  constructor() {
    this._client = new S3Client({
      region: S3_REGION,
      credentials: {
        accessKeyId: S3_ACCESS_KEY_ID,
        secretAccessKey: S3_ACCESS_SECRET_KEY,
      },
    });
  }

  private _getAssetKey({ path, file }: { path: string; file: multerFileType }) {
    return `${APP_NAME}-${path}-${randomUUID()}-${file.originalname}`;
  }

  private _getPath({ user, pathType }: { user: HUser; pathType: string }) {
    return `${user.id}-${pathType}`;
  }

  // async uploadAsset({
  //   file,
  //   user,
  //   Bucket = S3_BUCKET_NAME,
  //   ACL = ObjectCannedACL.private,
  //   pathType = "profilePicPath",
  // }: {
  //   file: multerFileType;
  //   user: HUser;
  //   Bucket?: string;
  //   ACL?: ObjectCannedACL;
  //   pathType?: string;
  // }) {
  //   const command = new PutObjectCommand({
  //     Bucket,
  //     Key: this._getAssetKey({ path: this._getPath({ user, pathType }), file }),
  //     Body: file.buffer,
  //     ContentType: file.mimetype,
  //     ACL,
  //   });

  //   await this._client.send(command);

  //   return command.input.Key;
  // }

  async uploadLargeAsset({
    file,
    user,
    Bucket = S3_BUCKET_NAME,
    ACL = ObjectCannedACL.private,
    pathType = "profilePicPath",
  }: {
    file: multerFileType;
    user: HUser;
    Bucket?: string;
    ACL?: ObjectCannedACL;
    pathType?: string;
  }) {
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

  async uploadLargeAssets({
    files,
    user,
    Bucket = S3_BUCKET_NAME,
    ACL = ObjectCannedACL.private,
  }: {
    files: multerFileType[];
    user: HUser;
    Bucket?: string;
    ACL?: ObjectCannedACL;
  }) {
    const Keys = await Promise.all(
      files.map((file) =>
        this.uploadLargeAsset({
          file,
          user,
          pathType: "coverPicsPaths",
          Bucket,
          ACL,
        }),
      ),
    );

    return Keys;
  }

  async getAsset({
    Bucket = S3_BUCKET_NAME,
    Key,
  }: {
    Bucket?: string;
    Key: string;
  }) {
    const command = new GetObjectCommand({
      Bucket,
      Key,
    });

    const result = await this._client.send(command);

    return result.Body;
  }

  async deleteAsset({
    Bucket = S3_BUCKET_NAME,
    Key,
  }: {
    Bucket?: string;
    Key: string;
  }) {
    const command = new DeleteObjectCommand({
      Bucket,
      Key,
    });

    await this._client.send(command);
  }

  async deleteAssets({
    Bucket = S3_BUCKET_NAME,
    Keys,
  }: {
    Bucket?: string;
    Keys: string[];
  }) {
    const command = new DeleteObjectsCommand({
      Bucket,
      Delete: {
        Objects: Keys.map((Key) => {
          return { Key };
        }),
      },
    });

    return await this._client.send(command);
  }

  async listKeys({
    Bucket = S3_BUCKET_NAME,
    Prefix,
  }: {
    Bucket?: string;
    Prefix: string;
  }) {
    const command = new ListObjectsV2Command({
      Bucket,
      Prefix,
    });

    return await this._client.send(command);
  }
}

export default new S3Service();
