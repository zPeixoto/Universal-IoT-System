import { IFiles } from '../database/drivers/mongoose/model/UploadDevice'

export interface IUpdateUploadDevice{
  _id?: string;
  userId?: string;
  deviceId?: string;
  firmwareLanguage?: string;
  uploaded?: boolean;
  uploadedDate?: Date;
  files?: IFiles[];
}