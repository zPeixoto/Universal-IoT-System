import Prisma, { PrismaClient } from "@prisma/client";

class RefreshTokenRepository{

  private repository: PrismaClient;

  constructor(){
    this.repository = new PrismaClient();
  }

  public async createRefreshToken(userId: string, expiresIn: number): Promise<Prisma.RefreshUserToken>{
    return await this.repository.refreshUserToken.create({
      data: {
        userId,
        expiresIn
      }
    });
  }

  public async findById(id: string): Promise<Prisma.RefreshUserToken | null>{
    return await this.repository.refreshUserToken.findFirst({
      where: {
        id
      }
    });
  }

  public async deleteAllRefreshTokenById(userId: string): Promise<Prisma.Prisma.BatchPayload>{
    return await this.repository.refreshUserToken.deleteMany({
      where: {
        userId
      }
    });

  }

}

export default RefreshTokenRepository;
