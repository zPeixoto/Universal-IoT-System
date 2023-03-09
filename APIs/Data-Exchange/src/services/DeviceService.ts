import { verify, JwtPayload } from 'jsonwebtoken';

import tokenConfig from '@config/tokens';
import AppExcepiton from '@errors/AppException'
import WebSocketServer from "@servers/webSocketServer";
import { IDeviceData } from '@database/drivers/mongoose/model/DeviceData';
import DeviceDataRepository from '@database/drivers/mongoose/repositories/DeviceDataRepository';
import AppException from '@errors/AppException';
import { devicesAPI } from '@utils/api';
import TokenProvider from '@utils/TokenProvider';
import {AxiosResponse} from 'axios';


interface IDeviceWithoutPassword {
  id: string
  password?: string
  userId: string | null
  createdAt: Date 
  updatedAt: Date 
}

class DeviceService {
  private deviceDataRepository; 

  constructor(){
    this.deviceDataRepository = new DeviceDataRepository();
  }
  
  public async verifyAuthToken(token: string): Promise<any>{
    try {
      const jwt_deviceToken = tokenConfig.jwt_deviceToken;
      const validateToken: JwtPayload = verify(token, jwt_deviceToken.secret!) as JwtPayload;

      if(!validateToken.sub)
          throw new AppExcepiton('There is no id available in the received token', '4.04', 0x130);
      
      return { message:"Token validated successfully", validateToken, responseCode: 0x01 };
    } catch {
      throw new AppExcepiton('Invalid token', '4.06', 0x129);
    }
  }

  public async saveData({ deviceId, content }: IDeviceData): Promise<any>{ 
    try {
      let device: AxiosResponse<IDeviceWithoutPassword>;
      const jwt_deviceToken = tokenConfig.jwt_deviceToken;

      //const validateToken: JwtPayload = verify(token, jwt_deviceToken.secret!) as JwtPayload;

      // if(!validateToken.sub)
      //     throw new AppExcepiton('There is no id available in the received token', '4.04', 0x130);

      const jwt_apiToken = tokenConfig.jwt_apiToken;
      const apiToken = await TokenProvider.generateToken(jwt_apiToken.secret!, "Data-Exchange API", jwt_apiToken.expiresIn);

      try {      
        device = await devicesAPI.get(
          '/device/filter/deviceid/' + deviceId,
          {
            headers: {
              'Content-Type': 'application/json',
              'Authorization': 'Bearer '+ apiToken
            },
            validateStatus: () => true
          }
        );
      } catch {
        throw new AppException('Error with server. Try later.', 500);
      }


      if(device.data.userId == null)
        return { message:"No user associated with this device", responseCode: 0x01 };
      
      const deviceData = await this.deviceDataRepository.create({ 
        deviceId, 
        userId: device.data.userId, 
        content 
      });
      
      if(deviceData.userId)
          WebSocketServer.sendDataUsers(deviceData.userId, { deviceId, userId: device.data.userId, content });

      return { message:"The data has been saved", deviceData, responseCode: 0x01 };
    } catch {
      throw new AppExcepiton('Invalid token', '4.06', 0x129);
    }
  }
}

export default new DeviceService();