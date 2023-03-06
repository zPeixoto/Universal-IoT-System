import Notification, { INotification } from '../model/Notification';

import { ICreateNotification, IUpdateReadFieldNotification } from '@interfaces/index'

class NotificationsRepository {
  private notificationRepository;

  constructor() {
    this.notificationRepository = Notification;
  }

  public async create({ titleContent, content, recipient_id, notificationType }: ICreateNotification): Promise<INotification> {
    return await this.notificationRepository.create({
      titleContent,
      content,
      recipient_id,
      notificationType
    });
  }

  // serviço não implementado
  public async filterByNotificationID(id: string ): Promise<INotification | null> {
    return await this.notificationRepository.findOne(
      { 
        _id: id 
      }
    );
  }

  public async filterByRecipientID(recipient_id: string): Promise<INotification[]> {
    return await this.notificationRepository.find(
      {
        recipient_id
      }
    );
  }

  public async filterByTimeRange(start_time: Date, end_time: Date): Promise<INotification[]> {
    return await this.notificationRepository.find(
      {
        createdAt: {
          $gte: start_time,
          $lte: end_time
        }
      }
    );
  }

  public async filterInLast_X_Hours(recipient_id: string, start_time: Date): Promise<INotification[]> {
    return await this.notificationRepository.find(
      {
        createdAt: {
          $gte: start_time
        },
        recipient_id
      }
    );
  }

  public async updateReadField({ id, readField }: IUpdateReadFieldNotification): Promise<INotification | null> {
    return await this.notificationRepository.findByIdAndUpdate(
      {
        _id: id
      },
      {
        read: readField
      },
      {
        useFindAndModify: false,
        new: true
      }
    )
  }

}

export default NotificationsRepository;