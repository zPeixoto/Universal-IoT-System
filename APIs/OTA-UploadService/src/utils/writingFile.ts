import fs from "fs";
import * as tmp from "tmp";
import path from 'path';
import { IFiles } from "../database/drivers/mongoose/model/UploadDevice";

interface IWritingFileResult {
  path: string;
  cleanupCallback: () => void;
}

const tmpFolder = path.resolve(__dirname, '..', '..', 'tmp');

export const writingFile = (files: IFiles[], userId: string): Promise<IWritingFileResult> => {
  return new Promise((resolve, reject) => {
    tmp.dir({ prefix: userId, tmpdir: tmpFolder, unsafeCleanup: true }, (err, path, cleanupCallback) => {
      if (err)
        reject(err);
      
      console.log('File: ', path);
      const filesPath = `${path}/user_files`;

      // Só cria se existir!
      fs.mkdirSync(filesPath);

      for (const oneFile of files) {
        fs.appendFileSync(`${filesPath}/${oneFile.nameFile}`, oneFile.file);
      }

      resolve({ path, cleanupCallback });
    });
  });
}
