import { hash } from 'bcryptjs';
import userRepository from '@database/ORM/prisma/repositories/UserRepository';
import Prisma from '@prisma/client'

import AppException from '@errors/AppException';

interface IRequest{
  name: string,
  email: string,
  password: string
}

interface IResponse {
  user: Pick<Prisma.Users, Exclude<keyof Prisma.Users, 'password' | 'avatar'>> & { password?: string; avatar?: string | null };
}

class CreateUserService {
  private userRepository;

  constructor(){
    this.userRepository = new userRepository();
  }

  public async execute({ name, email, password }: IRequest): Promise<IResponse> {

    const checkUserExists = await this.userRepository.filterByFieldString("email", email);

    if (checkUserExists) {
      throw new AppException('Email address already used', 409);
    }

    const hashedPassword = await hash(password, 8);

    const user = await this.userRepository.createUser({
      name,
      email,
      password: hashedPassword
    });

    return { user };
  }
}

export default CreateUserService;
