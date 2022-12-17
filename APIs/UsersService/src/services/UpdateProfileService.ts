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

class UpdateProfileService {
  private userRepository;

  constructor(){
    this.userRepository = new userRepository();
  }

  public async execute({ user_id, email, name, newPassword, password }: IRequest): Promise<Prisma.Users> {
    const user = await this.userRepository.filterById(user_id);

    if (!user) {
      throw new AppError('User not found.');
    }

    const userWithUpdatedEmail = await this.userRepository.filterByFieldString("email", email);

    if (userWithUpdatedEmail && userWithUpdatedEmail.id !== user_id) {
      throw new AppError('E-mail already in use.');
    }

    user.name = name;
    user.email = email;

    if (newPassword && !password) {
      throw new AppError(
        'You need to inform the old password to set the new password',
      );
    }

    if (newPassword && password) {
      const checkOldPassword = await compare(password, user.password);

      if (!checkOldPassword) {
        throw new AppError('Old password does not match.');
      }

      user.password = await hash(newPassword, 8);
    }

    return this.userRepository.updateUser(user);
  }
}

export default UpdateProfileService;
