import Prisma from '@prisma/client'
import { compare } from 'bcryptjs';
import UserRepository from '@database/ORM/prisma/repositories/UserRepository';
import GenerateSessionToken from './GenerateTokens';
import TokenProvider from '@utils/GenerateTokenProvider/TokenProvider';
import tokenConfig from '@config/tokens';

import AppException from '@errors/AppException';

interface IRequest {
  email: string;
  password: string;
}

interface IResponse {
  user: Pick<Prisma.Users, Exclude<keyof Prisma.Users, 'password' | 'avatar' >> & { password?: string; avatar?: string | null };
  userToken: string;
  refreshUserToken: Prisma.RefreshUserToken;
}

class AutheticateUserService {
  private userRepository;
  private generateSessionToken;

  constructor(){
    this.userRepository = new UserRepository();
    this.generateSessionToken = new GenerateSessionToken();
  }

  public async execute({ email, password }: IRequest): Promise<IResponse> {

    const user = await this.userRepository.filterByFieldString("email", email);

    if (!user) {
      throw new AppException('Incorrect email/password combination', 401);
    }

    const passwordMatched = await compare(password, user.password);

    if (!passwordMatched) {
      throw new AppException('Incorrect email/password combination', 401);
    }

    const jwt_userToken = tokenConfig.jwt_userToken;
    const userToken = await TokenProvider.generateToken(jwt_userToken.secret!, user.id, jwt_userToken.expiresIn);

    const refreshUserToken = await this.generateSessionToken.createRefreshToken(user.id);

    return {
      user,
      userToken,
      refreshUserToken,
    };
  }
}

export default AutheticateUserService;
