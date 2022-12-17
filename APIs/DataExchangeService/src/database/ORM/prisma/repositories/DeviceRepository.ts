import Prisma, { PrismaClient } from '@prisma/client'
import AppExcepiton from '../../../../errors/AppException';

class DeviceRepository{
  
  private repository: PrismaClient;

  constructor() {
    this.repository = new PrismaClient();
  }

  public async createDevice(password: string, userId: string | null): Promise<Prisma.Devices> {
    return await this.repository.devices.create({
      data: {
        password,
        userId
      }
    })
  }

  public async filterDevicesByUserId(id: string): Promise<Prisma.Devices[]> {
    return await this.repository.devices.findMany({
      where: { userId: id }
    })
  }

  public async filterDeviceById(id: string): Promise<Prisma.Devices | null> {
    return await this.repository.devices.findUnique({
      where: { id }
    })
  }

  public async updateDeviceField(field_1: string, value_1: any, field_2: string, value_2: any): Promise<Prisma.Devices> {
    return await this.repository.devices.update({
      where: { [field_1]: value_1 },
      data: { [field_2]: value_2 }
    })
  }
  
}

export default DeviceRepository;