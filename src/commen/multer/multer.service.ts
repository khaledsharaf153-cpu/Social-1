import { fileTypeFromBuffer } from "file-type";
import { readFile, unlink } from "node:fs/promises";
import { resolve } from "node:path";
import { BadRequestException } from "../types/exceptions.js";
import type { multerFileType } from "../types/multer.type.js";

export class MulterService {
  async processFile({
    file,
    acceptedFileTypes,
    folderName = "General",
  }: {
    file: multerFileType;
    acceptedFileTypes: string[];
    folderName: string;
  }) {
    let fileBuffer;

    if (file.path) {
      fileBuffer = await readFile(resolve(file.path));
    } else {
      fileBuffer = file.buffer;
    }
    file.buffer = fileBuffer;

    const fileType = await fileTypeFromBuffer(fileBuffer);

    if (
      !fileType ||
      (acceptedFileTypes.length && !acceptedFileTypes.includes(fileType.mime))
    ) {
      throw new BadRequestException({ message: "Invalid file format" });
    }

    if (file.path) {
      await unlink(file.path);
    }
  }

  // req.files = [{},{}]
  async checkFilesType({
    files,
    acceptedFileTypes,
    folderName,
  }: {
    files: multerFileType[];
    acceptedFileTypes: string[];
    folderName: string;
  }) {
    for (const file of files) {
      await this.processFile({ file, acceptedFileTypes, folderName });
    }
  }

  // req.files = {profilePic : [], coverPic : []}
  async checkFieldsType({
    fields,
    acceptedFileTypes,
    folderName,
  }: {
    fields: any;
    acceptedFileTypes: string[];
    folderName: string;
  }) {
    for (const key of Object.keys(fields)) {
      await this.checkFilesType({
        files: fields[key],
        acceptedFileTypes,
        folderName,
      });
    }
  }
}

export default new MulterService();
