import { Router } from "express";
import { auth } from "../../Middleware/authentication.middleware.js";
import { tokenTypeEnum } from "../../commen/enums/token.enum.js";
import tokenService from "../../commen/Tokens/token.service.js";
import userService, { UserService } from "./user.service.js";
import userRepository from "../../DB/Repository/user.repository.js";
import { responseFormatter } from "../../Middleware/response.middleware.js";
import { authorization } from "../../Middleware/authorization.middleware.js";
import { userRoleEnum } from "../../commen/enums/user.enum.js";
import { handleFilesMiddleware } from "../../Middleware/multer.middleware.js";
import { FileTypeEnum } from "../../commen/enums/multer.enum.js";
import { upload } from "../../commen/multer/multer.config.js";
export const userRouter = Router({ caseSensitive: true, strict: true });
userRouter.post("/rotate-token", auth(tokenTypeEnum.REFRESH), responseFormatter(async (req) => {
    const result = userService.rotateToken(req.payload);
    return { data: result };
}));
userRouter.get("/get-profile", auth(), responseFormatter(async (req) => {
    const result = userService.getUserProfile(req.user);
    return { data: result };
}));
userRouter.get("/test", auth(), authorization(userRoleEnum.ADMIN), responseFormatter(async (req) => {
    return { message: "Admin test done" };
}));
userRouter.post("/logout", auth(), responseFormatter(async (req) => {
    await userService.logout(req.payload);
}));
userRouter.post("/logout-all", auth(), responseFormatter(async (req) => {
    await userService.logoutAll(req.user, req.payload);
}));
userRouter.post("/upload-profile-pic", auth(), handleFilesMiddleware({
    multerMiddleware: upload({
        acceptedFileTypes: FileTypeEnum.image,
        fileSizeMB: 15,
        folderName: "User",
    }).single("profile-pic"),
    folderName: "User",
    acceptedFileTypes: FileTypeEnum.image,
}), responseFormatter(async (req) => {
    await userService.uploadProfilePic({
        file: req.file,
        user: req.user,
    });
}));
userRouter.post("/upload-cover-pics", auth(), handleFilesMiddleware({
    multerMiddleware: upload({
        acceptedFileTypes: FileTypeEnum.image,
        fileSizeMB: 15,
        folderName: "User",
    }).array("cover-pics", 5),
    folderName: "User",
    acceptedFileTypes: FileTypeEnum.image,
}), responseFormatter(async (req) => {
    await userService.uploadCoverPics({
        files: req.files,
        user: req.user,
    });
}));
