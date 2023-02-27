import { isAfter ,addMinutes, getUnixTime } from 'date-fns';

import tokenConfig from '@config/tokens';
import AppError from '@errors/AppException';
import TokenProvider from '@utils/TokenProvider';
import RefreshTokenRepository from "@database/ORM/prisma/repositories/RefreshTokenRepository";

class RefreshToken{
  private refreshTokenRepository;

  constructor(){
    this.refreshTokenRepository = new RefreshTokenRepository();
  }

  public async createRefreshToken(deviceId: string){
    const jwt_reafreshUserToken = tokenConfig.jw_refreshDeviceToken;
    const expiresIn = getUnixTime(addMinutes(new Date(), Number(jwt_reafreshUserToken.expiresIn.slice(0, -1))));
    
    await this.refreshTokenRepository.deleteAllRefreshTokenById(deviceId);
 
    return this.refreshTokenRepository.createRefreshToken(deviceId, expiresIn);
  }

  public async refreshSessionToken(id: string){
    const refreshToken = await this.refreshTokenRepository.findById(id);

    if (!refreshToken) {
      throw new AppError('Invalid refresh token', 401);
    }

    const jwt_deviceToken = tokenConfig.jwt_deviceToken;
    const userToken = await TokenProvider.generateToken(jwt_deviceToken.secret!, refreshToken.deviceId, jwt_deviceToken.expiresIn);

    const refreshTokenExpired = isAfter(getUnixTime(new Date()), refreshToken.expiresIn)

    if(refreshTokenExpired){
      await this.refreshTokenRepository.deleteAllRefreshTokenById(refreshToken.deviceId);
      return { newUserToken: userToken, newRefreshToken: await this.createRefreshToken(refreshToken.deviceId)}
    }

    return { newUserToken: userToken };

  }

  public async refreshAssociationToken(id: string){
    // const refreshToken = await this.refreshTokenRepository.findById(id);

    // if (!refreshToken) {
    //   throw new AppError('Invalid refresh token', 401);
    // }

    // const jwt_associationToken = tokenConfig.jwt_associationToken;
    // const associationToken = await TokenProvider.generateToken(jwt_associationToken.secret, refreshToken.userId, jwt_associationToken.expiresIn);

    // const refreshTokenExpired = isAfter(getUnixTime(new Date()), refreshToken.expiresIn);

    // if(refreshTokenExpired){
    //   await this.refreshTokenRepository.deleteAllRefreshTokenById(refreshToken.userId);
    //   return { newAssociationToken: associationToken, newRefreshToken: await this.createRefreshToken(refreshToken.userId)}
    // }

    // return { newAssociationToken: associationToken };

  }
}

export default RefreshToken;
