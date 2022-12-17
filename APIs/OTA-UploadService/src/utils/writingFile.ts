import fs from "fs";
import tmp from "tmp";
import path from 'path';
import crypto from 'crypto'; // Modulo do node

const tmpFolder = path.resolve(__dirname, '..', '..', 'tmp');

export const writingFile = (spiffsFile: Buffer, originalFileName: string): string => {
  const fileHash = crypto.randomBytes(10).toString('hex');
  const fileName = `${fileHash}-${originalFileName}`;
  
  tmp.file({ name: fileName, tmpdir: tmpFolder }, (err, path, fd, cleanupCallback) => {
    if (err)
      throw err;

    console.log('File: ', path);
    console.log('Filedescriptor: ', fd);

    fs.appendFile(path, spiffsFile, function (err) {
      if (err)
        throw err;
    });
  });

  return fileName;
}
