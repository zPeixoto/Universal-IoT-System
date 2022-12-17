import DeviceRepository from '@database/ORM/prisma/repositories/DeviceRepository';
import DeviceDataRepository from '@database/drivers/mongoose/repositories/DeviceDataRepository';
import Prisma, { PrismaClient } from '@prisma/client'
import AppExcepiton from '@errors/AppException'
import { verify, JwtPayload } from 'jsonwebtoken';
import GenerateDeviceToken from './GenerateTokens';
import { compare, hash } from 'bcryptjs';
import TokenProvider from '@utils/TokenProvider';
import tokenConfig from '@config/tokens';
import { IDeviceData } from '@database/drivers/mongoose/model/DeviceData';
import WebSocketServer from "@servers/webSocketServer";

interface IDeviceWithoutPassword {
  id: string
  password?: string
  userId: string | null
  createdAt: Date 
  updatedAt: Date 
}

class DeviceService {
  private deviceRepository; 
  private generateDeviceToken; 
  private deviceDataRepository; 

  constructor(){
    this.deviceRepository = new DeviceRepository();
    this.generateDeviceToken = new GenerateDeviceToken();
    this.deviceDataRepository = new DeviceDataRepository();
  }
  
  public async create({ password, userId }: Prisma.Devices): Promise<Prisma.Devices>{
    const hashedPassword = await hash(password, 8);

    if(userId !== null){
      const user = await new PrismaClient().users.findUnique({
        where: { id: userId }
      })
      
      if(user === null){
        throw new AppExcepiton('User ID does not exist', 400);
      }
    }

    return await this.deviceRepository.createDevice(hashedPassword, userId);    
  }

  public async filterByUserId(id: string): Promise<IDeviceWithoutPassword[]>{
    const device: IDeviceWithoutPassword[] = await this.deviceRepository.filterDevicesByUserId(id);   

    if(device.length == 0)
      return device;

    const deviceWithoutPassword = device.filter(element => { 
      delete element.password;
      return element;
    });

    return deviceWithoutPassword;
  }

  public async filterByDeviceId(id: string): Promise<IDeviceWithoutPassword>{
    const device: IDeviceWithoutPassword | null = await this.deviceRepository.filterDeviceById(id);   
   
    if(device === null)
      throw new AppExcepiton('Device ID does not exist', 400);

    delete device.password;

    return device;
  }

  public async unlinkDevice(deviceId: string, userId: string): Promise<IDeviceWithoutPassword[]>{
    
    const user = await new PrismaClient().users.findUnique({
      where: { id: userId }
    })
    
    if(user === null){
      throw new AppExcepiton('User ID does not exist', 400);
    }
    
    const device = await new PrismaClient().devices.findUnique({
      where: { id: deviceId }
    })
    console.log(device)
    if(device === null){
      throw new AppExcepiton('Device ID does not exist', 400);
    }

    if(device.userId === null){
      throw new AppExcepiton('Device is already unlinked', 400);
    }
    
    await this.deviceRepository.updateDeviceField("id", deviceId, "userId", null);  
    return await this.filterByUserId(userId);  
  }

  public async linkDevice(deviceId: string, userId: string): Promise<IDeviceWithoutPassword[]>{
    
    const user = await new PrismaClient().users.findUnique({
      where: { id: userId }
    })
    
    if(user === null){
      throw new AppExcepiton('User ID does not exist', 400);
    }

    const device = await new PrismaClient().devices.findUnique({
      where: { id: deviceId }
    })

    if(device === null){
      throw new AppExcepiton('Device ID does not exist', 400);
    }

    if(device.userId !== null){
      throw new AppExcepiton('Device is already linked', 400);
    }

    await this.deviceRepository.updateDeviceField("id", deviceId, "userId", userId);
    return await this.filterByUserId(userId);
  }

  public async auth(id: string, password: string, url: string ): Promise<any>{
    const device = await this.deviceRepository.filterDeviceById(id);
    
    if(!device){
        throw new AppExcepiton('Device ID does not exist', '4.04', 0x131);
    }
    
    const passwordMatched = await compare(password, device.password);

    if(!passwordMatched)
        throw new AppExcepiton('Incorrect password', '4.01', 0x132);

    const jwt_deviceToken = tokenConfig.jwt_deviceToken;
    const sessionToken = await TokenProvider.generateToken(jwt_deviceToken.secret!, device.id, jwt_deviceToken.expiresIn);

    const refreshDeviceToken = await this.generateDeviceToken.createRefreshToken(device.id);

    return { message: "Authentication done successfully", url, sessionToken, refreshDeviceToken, responseCode: 0x00 };
  }

  public async verifyAuthToken(token: string): Promise<any>{
    try {
      const jwt_deviceToken = tokenConfig.jwt_deviceToken;
      const validateToken: JwtPayload = verify(token, jwt_deviceToken.secret!) as JwtPayload;

      if(!validateToken.sub)
          throw new AppExcepiton('There is no id available in the received token', '4.04', 0x130);
      
      //await UpdateDeviceService.exec({ id: validateToken.sub, ip });
      
      return { message:"Token validated successfully", validateToken, responseCode: 0x01 };
    } catch {
      throw new AppExcepiton('Invalid token', '4.06', 0x129);
    }
  }

  public async saveData({ deviceId, content }: IDeviceData): Promise<any>{ 
    try {
      const jwt_deviceToken = tokenConfig.jwt_deviceToken;
      //const validateToken: JwtPayload = verify(token, jwt_deviceToken.secret!) as JwtPayload;

      // if(!validateToken.sub)
      //     throw new AppExcepiton('There is no id available in the received token', '4.04', 0x130);

      const device = await this.filterByDeviceId(deviceId);

      if(device.userId == null)
        return { message:"No user associated with this device", responseCode: 0x01 };
      
      const deviceData = await this.deviceDataRepository.create({ 
        deviceId, 
        userId: device.userId, 
        content 
      });
      
      if(deviceData.userId)
          WebSocketServer.sendDataUsers(deviceData.userId, { deviceId, userId: device.userId, content });

      return { message:"The data has been saved", deviceData, responseCode: 0x01 };
    } catch {
      throw new AppExcepiton('Invalid token', '4.06', 0x129);
    }
  }
}

// function exclude<Device, Key extends keyof Device>(device: Device[], ...keys: Key ): Omit<Device[], Key> {
//   for (let key of keys) {
//     delete device[key]
//   }
//   return device
// }


export default new DeviceService();