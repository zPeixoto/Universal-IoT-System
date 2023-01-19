import AppExcepiton from '@errors/AppException';

import notificationRespository from '@database/drivers/mongoose/repositories/NotificationRepository';
import { ICreateNotification } from '../interfaces'
import { INotification } from '@database/drivers/mongoose/model/Notification';

class CreateNotificationService {
  private notificationRepository;
  
  constructor(){
    this.notificationRepository = new notificationRespository();
  }

  public async exec({ titleContent, content, recipient_id, notificationType }: ICreateNotification): Promise<INotification>{
    try {
      return (await this.notificationRepository.create({ titleContent, content, recipient_id, notificationType })).transform();
    } catch {
      throw new AppExcepiton('Error creating notification', 400);
    }
  }
}


export const createNotificationService = new CreateNotificationService();