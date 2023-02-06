import UploadDevice, { IFiles, IUploadDevice } from '../model/UploadDevice';

export interface IUpdateUploadDevice{
  _id?: string;
  userId?: string;
  deviceId?: string;
  firmwareLanguage?: string;
  uploaded?: boolean;
  uploadedDate?: Date;
  files?: IFiles[];
}

class UploadDeviceRepository {
  private uploadDeviceRepository;

  constructor() {
    this.uploadDeviceRepository = UploadDevice;
  }

  public async create({ userId, deviceId, firmwareLanguage, uploaded, uploadedDate, files }: IUploadDevice): Promise<IUploadDevice> {
    return await this.uploadDeviceRepository.create({
      userId,
      deviceId,
      firmwareLanguage,
      uploaded,
      uploadedDate,
      files
    });
  }

  public async updateReadField(id: string, { userId, deviceId, firmwareLanguage, uploaded, uploadedDate, files }: IUpdateUploadDevice): Promise<IUploadDevice | null> {
    return await this.uploadDeviceRepository.findByIdAndUpdate(
      {
        _id: id
      },
      {
        userId,
        deviceId,
        firmwareLanguage,
        uploaded,
        uploadedDate,
        files
      },
      {
        useFindAndModify: false,
        new: true
      }
    )
  }
} 

export default UploadDeviceRepository;