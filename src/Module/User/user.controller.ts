import type { Request, Response } from "express";
import { Router } from "express";
import { auth } from "../../Middleware/authentication.middleware.js";
import { authorization } from "../../Middleware/authorization.middleware.js";
import { handleFilesMiddleware } from "../../Middleware/multer.middleware.js";
import { responseFormatter } from "../../Middleware/response.middleware.js";
import { FileTypeEnum } from "../../commen/enums/multer.enum.js";
import { tokenTypeEnum } from "../../commen/enums/token.enum.js";
import { userRoleEnum } from "../../commen/enums/user.enum.js";
import { upload } from "../../commen/multer/multer.config.js";
import type { multerFileType } from "../../commen/types/multer.type.js";
import userService from "./user.service.js";
import s3Service from "../../commen/S3_Service/s3.service.js";
import { pipeline } from "node:stream/promises";

export const userRouter = Router({ caseSensitive: true, strict: true });

userRouter.post(
  "/rotate-token",
  auth(tokenTypeEnum.REFRESH),
  responseFormatter(async (req: Request) => {
    const result = userService.rotateToken(req.payload);
    return { data: result };
  }),
);

userRouter.get(
  "/get-profile",
  auth(),
  responseFormatter(async (req: Request) => {
    const result = userService.getUserProfile(req.user);
    return { data: result };
  }),
);

// test for admin authorization
userRouter.get(
  "/test",
  auth(),
  authorization(userRoleEnum.ADMIN),
  responseFormatter(async (req: Request) => {
    return { message: "Admin test done" };
  }),
);
//////////

userRouter.post(
  "/logout",
  auth(),
  responseFormatter(async (req: Request) => {
    await userService.logout(req.payload);
  }),
);

userRouter.post(
  "/logout-all",
  auth(),
  responseFormatter(async (req: Request) => {
    await userService.logoutAll(req.user, req.payload);
  }),
);

userRouter.post(
  "/upload-profile-pic",
  auth(),
  handleFilesMiddleware({
    multerMiddleware: upload({
      acceptedFileTypes: FileTypeEnum.image,
      fileSizeMB: 15,
      folderName: "User",
    }).single("profile-pic"),
    folderName: "User",
    acceptedFileTypes: FileTypeEnum.image,
  }),
  responseFormatter(async (req: Request) => {
    await userService.uploadProfilePic({
      file: req.file as multerFileType,
      user: req.user,
    });
  }),
);

userRouter.post(
  "/upload-cover-pics",
  auth(),
  handleFilesMiddleware({
    multerMiddleware: upload({
      acceptedFileTypes: FileTypeEnum.image,
      fileSizeMB: 15,
      folderName: "User",
    }).array("cover-pics", 5),
    folderName: "User",
    acceptedFileTypes: FileTypeEnum.image,
  }),
  responseFormatter(async (req: Request) => {
    await userService.uploadCoverPics({
      files: req.files as multerFileType[],
      user: req.user,
    });
  }),
);

userRouter.get(
  "/assets/*Key",
  // auth(),
  async (req, res) => {
    const Key = req.params.Key.join("/");
    const fileContent = await s3Service.getAsset({ Key });
    const fileName = req.params.Key[req.params.Key.length - 1];

    if ((req.query.download = "true")) {
      res.setHeader("Content-Disposition", `attachment; fileName=${fileName}`);
    }
    return await pipeline(fileContent as NodeJS.ReadableStream, res);
  },
);
