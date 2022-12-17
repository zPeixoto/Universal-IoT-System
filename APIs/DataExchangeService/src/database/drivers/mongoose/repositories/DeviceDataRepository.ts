import DeviceData, { IDeviceData } from '../model/DeviceData';

class DeviceDataRepository {
  private deviceDataRepository;

  constructor() {
    this.deviceDataRepository = DeviceData;
  }

  public async create({ deviceId, userId, content, delivered }: IDeviceData): Promise<IDeviceData> {
    return await this.deviceDataRepository.create({
      deviceId,
      userId,
      content,
      delivered
    });
  }
}

export default DeviceDataRepository;