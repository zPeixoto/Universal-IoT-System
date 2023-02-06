import tokenConfig from '@config/tokens';
import AppExcepiton from '@errors/AppException'
import { IUserData } from '@database/drivers/mongoose/model/UserData';
import UserDataRepository from '@database/drivers/mongoose/repositories/UserDataRepository';

class UserService {
  private userDataRepository; 

  constructor(){
    this.userDataRepository = new UserDataRepository();
  }
  
  public async saveData({ userId, deviceId, content }: IUserData): Promise<any>{
    try {
      const jwt_deviceToken = tokenConfig.jwt_deviceToken;
      //const validateToken: JwtPayload = verify(token, jwt_deviceToken.secret!) as JwtPayload;

      // if(!validateToken.sub)
      //     throw new AppExcepiton('There is no id available in the received token', '4.04', 0x130);
      
      const deviceData = await this.userDataRepository.create({ userId, deviceId, content });
      return deviceData;
    } catch {
      throw new AppExcepiton('Invalid token', '4.06', 0x129);
    }
  }
}

export default new UserService();