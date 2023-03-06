import fs from "fs";
import events from 'events';
import { AxiosError, AxiosResponse } from 'axios';
import { spawn, execSync  } from 'child_process';

import AppException from '@errors/AppException'
import { IFiles, IUploadDevice } from '@database/drivers/mongoose/model/UploadDevice';
import UploadDeviceRepository from '@database/drivers/mongoose/repositories/UploadDeviceRepository';

import { writingFile } from '@utils/writingFile';
import { dataExchangeAPI, notificationAPI } from '@utils/api';

import tokenConfig from '@config/tokens';
import TokenProvider from '@utils/GenerateTokenProvider/tokenProvider';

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


    //if(!language_available?.filter(element => element === firmwareLanguage).length)
      
    switch (firmwareLanguage) {
      case language_available![0]: // arduino
        const fileNamesArduino = process.env.REQUIRED_FILES_ARDUINO?.split(';');
       
        for (let i = 0; i < fileNamesArduino!.length; i++) {
          const foundElement = files!.find(element => element.nameFile == fileNamesArduino![i]);
          if(!foundElement)
            throw new AppException('files is missing.', 400);
        }

        files.sort((a, b) => a.size - b.size);
        
        files[1].nameFile="partitions_singleapp.bin"; 
        files[2].nameFile="bootloader.bin"; 
        files[3].nameFile="firmware.bin";

        break;
      case language_available![1]: // espressif
        break;
      case language_available![2]: // espruino
        const fileNamesEspruino = process.env.REQUIRED_FILES_ESPRUINO?.split(';');

        for (let i = 0; i < fileNamesEspruino!.length; i++) {
          const foundElement = files!.find(element => element.nameFile == fileNamesEspruino![i]);
          if(!foundElement)
            throw new AppException('files is missing.', 400);
        }
        
        files.sort((a, b) => a.size - b.size);
        
        files[1].nameFile="partitions_singleapp.bin"; 
        files[2].nameFile="bootloader.bin"; 
        files[3].nameFile="firmware.bin";
        break;
      case language_available![3]: // micropython
        const regExp = new RegExp(process.env.REQUIRED_FILES_MICROPYTHON!, 'g');

        if(!regExp.exec(files[0].nameFile))
          throw new AppException('files is missing.', 400);

        files[0].nameFile="firmware.bin"; 
        break;
      default:
        throw new AppException('Invalid firmware language.', 400);
    }
    
    // Verifica se o Device Id existe.
    try {      
      response = await dataExchangeAPI.get(
        '/device/filter/deviceid/' + deviceId,
        {
          headers: {
            'Content-Type': 'application/json',
            // 'Authorization': 'Bearer '+ sessionToken
          },
          validateStatus: () => true
        }
      );
    } catch {
      throw new AppException('Error with server. Try later.', 500);
    }

    // Verifica se o Device Id está associado ao utilizador.
    if(response.data.userId !== userId)
      throw new AppException('This device is not associated with this user', 409);
  
    // Verifica se o Device Id está online.
    try {      
      response = await dataExchangeAPI.get(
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
      throw new AppException('Error with server. Try later.', 500);
    }

    // if(!response.data.isOnline)
    //   throw new AppException('Device is not online', 409);
   
    const { path, cleanupCallback } = await writingFile(files, userId);

    const file = await this.genSPIFFS(path);

    files.push(file);
    
    const deviceUploadData: IUploadDevice = await this.uploadDeviceService.create({ 
      userId,
      deviceId,
      firmwareLanguage,
      files
    });

    const jwt_apiToken = tokenConfig.jwt_apiToken;
    const apiToken = await TokenProvider.generateToken(jwt_apiToken.secret!, "Slave-Upload", jwt_apiToken.expiresIn);
    this.newFirmwareEmitter.emit('UploadNewFirmware', deviceUploadData._id, deviceUploadData.userId, response.data.deviceIP, path, apiToken, cleanupCallback);
    
    deviceUploadData.files = undefined!;
    deviceUploadData.uploaded = undefined; 

    return deviceUploadData;
  }


  public async uploadNewFirmware(updateId: string, userId:string, deviceIp: string, path: Buffer, apiToken: string, cleanupCallback: () => void) {
    let response = "";

    console.log("Evento iniciado...");

    const returnCmd = spawn('python', ['./tools/espota.py', '-i', deviceIp, '-p', process.env.OTA_PORT!, '-f', `${path}\\spiffs.bin`,'-s', '-d', '-r', '2>&1'],  {shell: true});

    // Exibe o conteúdo do diretório atual no console
    returnCmd.stdout.on('data', async (data) => {
      console.log(data.toString());

      if(data.toString().includes("[INFO]: Success")){
        await this.uploadDeviceService.updateReadField(updateId, { uploaded: true, uploadedDate: new Date() });
        cleanupCallback();
        try {      
          response = await notificationAPI.post(
            '/create',
            {
              "titleContent": "Atualização do firmware concluida!",
              "content": "O firmware do seu dispositivo slave com atualizado com sucesso.",
              "recipient_id": userId,
              "notificationType": 1
            },
            {
              headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer '+ apiToken
              },
            }
          );
        } catch(err) {
          const error = err as AxiosError<Error>;
          console.log(`Error response from Notifications API: ${JSON.stringify(error.response!.data)}`); // Error 500
        }
      }else if(data.toString().includes("[ERROR]")){
        console.log(data.toString());
        try {      
          await notificationAPI.post(
            '/create',
            {
              "titleContent": "Atualização do firmware falhou",
              "content": "Ocorreu um erro na atualização do seu dispositivo slave. Tente novamente.",
              "recipient_id": userId,
              "notificationType": 0
            },
            {
              headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer '+ apiToken
              },
            }
          );
        } catch(err) {
          const error = err as AxiosError<Error>;
          console.log(`Error response from Notifications API: ${JSON.stringify(error.response!.data)}`); // Error 500
        }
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
