import Prisma from '@prisma/client'
import userRepository from '@database/ORM/prisma/repositories/UserRepository';

import { hash, compare } from 'bcryptjs';

import AppError from '@errors/AppError';

interface IRequest {
  user_id: string;
  name: string;
  email: string;
  password?: string;
  newPassword?: string;
}

interface IResponse {
  user: Pick<Prisma.Users, Exclude<keyof Prisma.Users, 'password' | 'avatar'>> & { password?: string; avatar?: string | null };
}

class UpdateProfileService {
  private userRepository;

  constructor(){
    this.userRepository = new userRepository();
  }

  public async execute({ user_id, email, name, newPassword, password }: IRequest): Promise<IResponse> {
    const userById = await this.userRepository.filterById(user_id);

    if (!userById) {
      throw new AppError('User not found', 404);
    }

    const userWithUpdatedEmail = await this.userRepository.filterByFieldString("email", email);

    if (userWithUpdatedEmail && userWithUpdatedEmail.id !== user_id) {
      throw new AppError('E-mail already in use', 409);
    }

    userById.name = name;
    userById.email = email;

    if (newPassword && !password) {
      throw new AppError('You need to inform the old password to set the new password', 400);
    }

    if (newPassword && password) {
      const checkOldPassword = await compare(password, userById.password);

      if (!checkOldPassword) {
        throw new AppError('Old password does not match', 400);
      }

      userById.password = await hash(newPassword, 8);
    }

    const user  = await this.userRepository.updateUser(userById);

    return { user };
  }
}

export default UpdateProfileService;
