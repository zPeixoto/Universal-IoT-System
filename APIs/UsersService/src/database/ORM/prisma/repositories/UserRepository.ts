import Prisma, { PrismaClient } from '@prisma/client'

import AppExcepiton from '../../../../errors/AppError';

interface IRequest {
  name: string;
  email: string;
  password: string;
}

class UserRepository{

  private repository: PrismaClient;

  constructor() {
    this.repository = new PrismaClient();
  }

  public async createUser({ name, email, password }: IRequest): Promise<Prisma.Users> {
    return await this.repository.users.create({
      data: {
        name,
        email,
        password
      }
    })
  }

  public async filterById(id: string): Promise<Prisma.Users> {
    const user = await this.repository.users.findUnique({
      where: { id: id }
    })

    if(!user)
      throw new AppExcepiton('User ID does not exist');

    return user;
  }

  public async filterByFieldString(field: string, value: string): Promise<Prisma.Users | null> {
    const user = await this.repository.users.findUnique({
      where: { [field]: value }
    })

    return user;
  }

  public async updateUser(user: Prisma.Users): Promise<Prisma.Users> {
    return await this.repository.users.update({
      where: {
        id: user.id
      },
      data:{
        name: user.name,
        email: user.email,
        password: user.password
      }
    })
  }

  public async updateUserAvatar(user: Prisma.Users): Promise<Prisma.Users> {
    return await this.repository.users.update({
      where: {
        id: user.id
      },
      data:{
        avatar: user.avatar
      }
    })
  }
}

export default UserRepository;
