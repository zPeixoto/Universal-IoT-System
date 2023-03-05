import Prisma from '@prisma/client'
import userRepository from '@database/ORM/prisma/repositories/UserRepository';
import AppException from '@errors/AppException';

interface IRequest{
  user_id: string,
}

interface IResponse {
  user: Pick<Prisma.Users, Exclude<keyof Prisma.Users, 'password' | 'avatar' >> & { password?: string; avatar?: string | null };
}

class ShowProfileService{
  private userRepository;

  constructor(){
    this.userRepository = new userRepository();
  }

  public async execute({ user_id }: IRequest): Promise<IResponse> {
    const user = await this.userRepository.filterById(user_id);

    if(!user){
      throw new AppException('User not found', 404);
    }

    return { user };
  }
}

export default ShowProfileService;

