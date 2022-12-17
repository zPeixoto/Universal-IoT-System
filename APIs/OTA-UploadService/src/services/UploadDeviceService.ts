import UploadDeviceRepository from '../database/drivers/mongoose/repositories/UploadDeviceRepository';
import { dataExchangeService } from '../utils/api';

import { IUploadDevice } from '../database/drivers/mongoose/model/UploadDevice';

import AppException from '../errors/AppException'
import { AxiosResponse } from 'axios';

import events from 'events';
import { spawn, exec } from 'child_process';

import { writingFile } from '../utils/writingFile';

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

    const language_available = process.env.FIRMWARE_LANG_AVAILABLE?.split(';');

    if(!language_available?.filter(element => element === firmwareLanguage).length)
      throw new AppException('Error with server. Try later.', 401);
    

    const spiffsFile = files!.find(element => element.nameFile == "spiffs.bin");

    if(!spiffsFile)
      throw new AppException('Spiffs file is missing.', 401);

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

    if(response.data.userId !== userId)
      throw new AppException('This device is not associated with this user', 401);
  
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

    // if(!response.data.isOnline)
    //   throw new AppException('Device is not online', 401);


    const deviceUploadData: IUploadDevice = await this.uploadDeviceService.create({ 
      userId,
      deviceId,
      firmwareLanguage,
      files
    });

    const fileName = writingFile(spiffsFile.file, spiffsFile.nameFile);
    this.newFirmwareEmitter.emit('UploadNewFirmware', deviceUploadData._id, response.data.deviceIP, fileName);
    
    deviceUploadData.files = undefined!;
    deviceUploadData.uploaded = undefined; 

    return deviceUploadData;
  }


  public async uploadNewFirmware(id: string, deviceIp: string, spiffsFile: Buffer) {
    console.log("Evento iniciado...");
    const returnCmd = spawn('python', ['./tools/espota.py', '-i', '192.168.1.232', '-p', process.env.OTA_PORT!, '-f', `./tmp/${spiffsFile}`,'-s', '-d', '-r', '2>&1'],  {shell: true});
    
    // Exibe o conteúdo do diretório atual no console
    returnCmd.stdout.on('data', async (data) => {
      console.log(data.toString());
      if(data.toString().includes("[INFO]: Success")){
        await this.uploadDeviceService.updateReadField(id, {uploaded: true, uploadedDate: new Date()});
      }else if(data.toString().includes("[ERROR]")){
        console.log(data.toString());
      }
    });

    // Exibe um erro quando ocorre algum erro durante a execução do comando
    returnCmd.on('error', error  => console.error(`exec error: ${error}`));

    // Exibe uma mensagem quando o processo filho é finalizado
    returnCmd.on('exit', code => console.log(`Process exited with code ${code}`));
  } 
}


export default new UploadDeviceService();
