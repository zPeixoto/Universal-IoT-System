import Prisma from '@prisma/client'
import userRepository from '@database/ORM/prisma/repositories/UserRepository';
import AppError from '@errors/AppError';

class ShowProfileService{
  private userRepository;

  constructor(){
    this.userRepository = new userRepository();
  }

  public async execute({ user_id } :{ user_id: string }): Promise<Prisma.Users> {
    const user = await this.userRepository.filterById(user_id);

    if(!user){
      throw new AppError('User not found');
    }

    return user;
  }
}

export default ShowProfileService;

