import type { NextFunction, Request, Response } from "express";
import multerService from "../commen/multer/multer.service.js";

export async function checkFileContent({
  req,
  acceptedFileTypes = [],
  folderName,
}: {
  req: Request;
  acceptedFileTypes: any;
  folderName: string;
}) {
  if (req.file) {
    await multerService.processFile({
      file: req.file,
      acceptedFileTypes,
      folderName,
    });
  } else if (Array.isArray(req.files)) {
    await multerService.checkFilesType({
      files: req.files,
      acceptedFileTypes,
      folderName,
    });
  } else if (typeof req.files === "object") {
    await multerService.checkFieldsType({
      fields: req.files,
      acceptedFileTypes,
      folderName,
    });
  }
}

export function handleFilesMiddleware({
  multerMiddleware,
  folderName,
  acceptedFileTypes,
}: {
  multerMiddleware: (req: Request, res: Response, next: NextFunction) => void;
  folderName: string;
  acceptedFileTypes: any;
}) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const customNext = async (error: string) => {
      if (error) {
        next(error);
        return;
      }

      try {
        await checkFileContent({ req, folderName, acceptedFileTypes });
        next();
      } catch (error) {
        next(error);
      }
    };

    return multerMiddleware(req, res, customNext);
  };
}
