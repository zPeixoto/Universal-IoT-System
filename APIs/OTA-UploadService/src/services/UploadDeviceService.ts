import UploadDeviceRepository from '../database/drivers/mongoose/repositories/UploadDeviceRepository';
import { dataExchangeService } from '../utils/api';

import { IFiles, IUploadDevice } from '../database/drivers/mongoose/model/UploadDevice';

import AppException from '../errors/AppException'
import { AxiosResponse } from 'axios';

import events from 'events';
import { spawn, execSync  } from 'child_process';

import { writingFile } from '../utils/writingFile';

import fs from "fs";

class UploadDeviceService {
  private uploadDeviceService; 
  private newFirmwareEmitter;

  constructor(){
    this.uploadDeviceService = new UploadDeviceRepository();

    this.newFirmwareEmitter = new events.EventEmitter();

    // Evento UploadNewFirmware
    this.newFirmwareEmitter.on('UploadNewFirmware', this.uploadNewFirmware.bind(this));
  }
  
  public async submitUploadRequest({ userId, deviceId, firmwareLanguage, files }: IUploadDevice): Promise<IUploadDevice>{
    let response: AxiosResponse<any, any>;

    const fileNames = process.env.REQUIRED_FILES?.split(';');
    const language_available = process.env.FIRMWARE_LANG_AVAILABLE?.split(';');

    if(!language_available?.filter(element => element === firmwareLanguage).length)
      throw new AppException('Error with server. Try later.', 401);

    for (let i = 0; i < fileNames!.length; i++) {
      const foundElement = files!.find(element => element.nameFile == fileNames![i]);
      if(!foundElement)
      throw new AppException('files is missing.', 401);
    }
      
    // Verifica se o Device Id existe.
    try {      
      response = await dataExchangeService.get(
        '/device/filter/deviceid/' + deviceId,
        {
          headers: {
            'Content-Type': 'application/json',
            //'Authorization': 'Bearer '+ sessionToken
          },
          validateStatus: () => true
        }
      );
    } catch {
      throw new AppException('Error with server. Try later.', 401);
    }

    // Verifica se o Device Id está associado ao utilizador.
    if(response.data.userId !== userId)
      throw new AppException('This device is not associated with this user', 401);
  
    // Verifica se o Device Id está online.
    try {      
      response = await dataExchangeService.get(
        '/device/filter/online/deviceid/' + deviceId,
        {
          headers: {
            'Content-Type': 'application/json',
            //'Authorization': 'Bearer '+ sessionToken
          },
          validateStatus: () => true
        }
      );
    } catch {
      throw new AppException('Error with server. Try later.', 401);
    }

    if(!response.data.isOnline)
      throw new AppException('Device is not online', 401);
   
    const { path, cleanupCallback } = await writingFile(files, userId);

    const file = await this.genSPIFFS(path);

    files.push(file);

    const deviceUploadData: IUploadDevice = await this.uploadDeviceService.create({ 
      userId,
      deviceId,
      firmwareLanguage,
      files
    });
    
    this.newFirmwareEmitter.emit('UploadNewFirmware', deviceUploadData._id, path, cleanupCallback);
    
    deviceUploadData.files = undefined!;
    deviceUploadData.uploaded = undefined; 

    return deviceUploadData;
  }


  public async uploadNewFirmware(id: string, path: Buffer, cleanupCallback: () => void) {
    console.log("Evento iniciado...");

    const returnCmd = spawn('python', ['./tools/espota.py', '-i', '192.168.1.232', '-p', process.env.OTA_PORT!, '-f', `${path}\\spiffs.bin`,'-s', '-d', '-r', '2>&1'],  {shell: true});
    
    // Exibe o conteúdo do diretório atual no console
    returnCmd.stdout.on('data', async (data) => {
      console.log(data.toString());

      if(data.toString().includes("[INFO]: Success")){
        await this.uploadDeviceService.updateReadField(id, { uploaded: true, uploadedDate: new Date() });
        cleanupCallback();
      }else if(data.toString().includes("[ERROR]")){
        console.log(data.toString());
      }
    });

    // Exibe um erro quando ocorre algum erro durante a execução do comando
    returnCmd.on('error', error  => console.error(`exec error: ${error}`));

    // Exibe uma mensagem quando o processo filho é finalizado
    returnCmd.on('exit', code => console.log(`Process exited with code ${code}`));
  } 

  public async genSPIFFS(path: string): Promise<IFiles> {
    execSync(`python ./tools/spiffsgen.py ${process.env.SPIFFSGEN_SIZE!} ${path}/user_files ${path}/spiffs.bin`);
    
    const file: IFiles = {
      nameFile: "spiffs.bin",
      encoding: "7bit",
      size: fs.statSync(`${path}/spiffs.bin`).size,
      file: fs.readFileSync(`${path}/spiffs.bin`)
    }

    return file;
  } 
}

export default new UploadDeviceService();
