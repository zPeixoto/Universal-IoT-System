import RefreshTokenRepository from "@database/ORM/prisma/repositories/RefreshTokenRepository";
import { isAfter ,addMinutes, getUnixTime } from 'date-fns';
import TokenProvider from '@utils/GenerateTokenProvider/tokenProvider';
import AppException from '@errors/AppException';
import tokenConfig from '@config/tokens';

class RefreshToken{
  private refreshTokenRepository;

  constructor(){
    this.refreshTokenRepository = new RefreshTokenRepository();
  }

  public async createRefreshToken(userId: string){

    const jwt_reafreshUserToken = tokenConfig.jw_refreshUserToken;
    const expiresIn = getUnixTime(addMinutes(new Date(), Number(jwt_reafreshUserToken.expiresIn.slice(0, -1))));

    await this.refreshTokenRepository.deleteAllRefreshTokenById(userId);

    return this.refreshTokenRepository.createRefreshToken(userId, expiresIn);
  }

  public async refreshSessionToken(id: string){
    const refreshUserToken = await this.refreshTokenRepository.findById(id);

    if (!refreshUserToken) {
      throw new AppException('Invalid refresh user token', 400);
    }

    const jwt_userToken = tokenConfig.jwt_userToken;

    const userToken = await TokenProvider.generateToken(jwt_userToken.secret!, refreshUserToken.userId, jwt_userToken.expiresIn);

    const refreshTokenExpired = isAfter(getUnixTime(new Date()), refreshUserToken.expiresIn)

    if(refreshTokenExpired){
      await this.refreshTokenRepository.deleteAllRefreshTokenById(refreshUserToken.userId);
      return { newUserToken: userToken, newRefreshToken: await this.createRefreshToken(refreshUserToken.userId)}
    }

    return { newUserToken: userToken };

  }

  public async generateDeviceAssociationToken(id: string){
    const jwt_deviceAssociationToken = tokenConfig.jwt_deviceAssociationToken;
    const associationToken = await TokenProvider.generateToken(jwt_deviceAssociationToken.secret!, id, jwt_deviceAssociationToken.expiresIn);

    return { newAssociationToken: associationToken };
  }
}

export default RefreshToken;
