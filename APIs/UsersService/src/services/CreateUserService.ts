import { hash } from 'bcryptjs';
import userRepository from '@database/ORM/prisma/repositories/UserRepository';
import Prisma from '@prisma/client'

import AppError from '@errors/AppError';

interface IRequest{
  name: string,
  email: string,
  password: string
}

class CreateUserService {
  private userRepository;

  constructor(){
    this.userRepository = new userRepository();
  }

  public async execute({ name, email, password }: IRequest): Promise<Prisma.Users> {

    const checkUserExists = await this.userRepository.filterByFieldString("email", email);

    if (checkUserExists) {
      throw new AppError('Email address already used.');
    }

    const hashedPassword = await hash(password, 8);

    return await this.userRepository.createUser({
      name,
      email,
      password: hashedPassword
    });
  }
}

export default CreateUserService;
