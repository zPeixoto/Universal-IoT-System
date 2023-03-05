import Prisma from '@prisma/client'
import path from 'path';
import fs from 'fs';

import uploadConfig from '@config/upload';
import userRepository from '@database/ORM/prisma/repositories/UserRepository';

import AppException from '@errors/AppException';

interface IRequest {
  user_id: string;
  avatarFilename: string;
}

interface IResponse {
  user: Pick<Prisma.Users, Exclude<keyof Prisma.Users, 'password' | 'avatar'>> & { password?: string; avatar?: string | null };
}

class UpdateUserAvatarService {
  private userRepository;

  constructor(){
    this.userRepository = new userRepository();
  }

  public async execute({ user_id, avatarFilename }: IRequest): Promise<IResponse> {
    const userById = await this.userRepository.filterById(user_id);

    if (!userById) {
      throw new AppException('User not found', 404);
    }

    if (userById.avatar) {
      const userAvatarFilePath = path.join(uploadConfig.directory, userById.avatar);

      if (fs.existsSync(userAvatarFilePath)) {
        await fs.promises.unlink(userAvatarFilePath);
      }
    }

    userById.avatar = avatarFilename;

    const user = await this.userRepository.updateUserAvatar(userById);

    return { user }
  }
}

export default UpdateUserAvatarService;
