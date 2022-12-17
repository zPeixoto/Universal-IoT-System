import Prisma from '@prisma/client'
import path from 'path';
import fs from 'fs';

import uploadConfig from '@config/upload';
import userRepository from '@database/ORM/prisma/repositories/UserRepository';

import AppError from '@errors/AppError';

interface IRequest {
  user_id: string;
  avatarFilename: string;
}

class UpdateUserAvatarService {
  private userRepository;

  constructor(){
    this.userRepository = new userRepository();
  }

  public async execute({ user_id, avatarFilename }: IRequest): Promise<Prisma.Users> {
    const user = await this.userRepository.filterById(user_id);

    if (!user) {
      throw new AppError('Only authenticated users can change avatar.', 401);
    }

    if (user.avatar) {
      const userAvatarFilePath = path.join(uploadConfig.directory, user.avatar);

      if (fs.existsSync(userAvatarFilePath)) {
        await fs.promises.unlink(userAvatarFilePath);
      }
    }

    user.avatar = avatarFilename;

    return this.userRepository.updateUserAvatar(user);
  }
}

export default UpdateUserAvatarService;
