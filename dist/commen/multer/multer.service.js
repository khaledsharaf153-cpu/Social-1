import { fileTypeFromBuffer } from "file-type";
import { readFile, unlink } from "node:fs/promises";
import { resolve } from "node:path";
import { BadRequestException } from "../types/exceptions.js";
export class MulterService {
    async processFile({ file, acceptedFileTypes, folderName = "General", }) {
        let fileBuffer;
        if (file.path) {
            fileBuffer = await readFile(resolve(file.path));
        }
        else {
            fileBuffer = file.buffer;
        }
        file.buffer = fileBuffer;
        const fileType = await fileTypeFromBuffer(fileBuffer);
        if (!fileType ||
            (acceptedFileTypes.length && !acceptedFileTypes.includes(fileType.mime))) {
            throw new BadRequestException({ message: "Invalid file format" });
        }
        if (file.path) {
            await unlink(file.path);
        }
    }
    async checkFilesType({ files, acceptedFileTypes, folderName, }) {
        for (const file of files) {
            await this.processFile({ file, acceptedFileTypes, folderName });
        }
    }
    async checkFieldsType({ fields, acceptedFileTypes, folderName, }) {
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
