import Prisma, { PrismaClient } from "@prisma/client";

class RefreshTokenRepository{

  private repository: PrismaClient;

  constructor(){
    this.repository = new PrismaClient();
  }

  public async createRefreshToken(deviceId: string, expiresIn: number): Promise<Prisma.RefreshDeviceToken>{
    return await this.repository.refreshDeviceToken.create({
      data: {
        deviceId,
        expiresIn
      }
    });
  }

  public async findById(id: string): Promise<Prisma.RefreshDeviceToken | null>{
    return await this.repository.refreshDeviceToken.findFirst({
      where: {
        id
      }
    });

  }

  public async deleteAllRefreshTokenById(deviceId: string): Promise<Prisma.Prisma.BatchPayload>{
    return await this.repository.refreshDeviceToken.deleteMany({
      where: {
        deviceId
      }
    });

  }

}

export default RefreshTokenRepository;