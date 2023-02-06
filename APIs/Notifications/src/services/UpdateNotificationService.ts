import { INotification } from '@database/drivers/mongoose/model/Notification';
import notificationRespository from '@database/drivers/mongoose/repositories/NotificationRepository';

import { IUpdateReadFieldNotification } from '../interfaces'

import AppExcepiton from '@errors/AppException';

class UpdateNotificationService {
  private notificationRepository;
  
  constructor(){
    this.notificationRepository = new notificationRespository();
  }

  public async exec({ id, readField }: IUpdateReadFieldNotification): Promise<INotification | null>{
    let notification: INotification | null;
    
    try {
      notification = await this.notificationRepository.updateReadField({ id, readField })
    } catch (error) {
      throw new AppExcepiton('Error update the read field', 400);
    }
    
    if(!notification)
      throw new AppExcepiton('ID does not exist', 404);

    return notification
  
  }
}

export const updateNotificationService = new UpdateNotificationService();
